import copy
import logging
import os
import re
import time
from typing import Any

import requests
from django.conf import settings

from apps.scrapers.models import ExternalServiceCall

logger = logging.getLogger(__name__)

_VERBOSE_OMIT_KEYS = frozenset({
    'html',
    'body',
    'raw_html',
    'page_html',
    'content_html',
    'screenshot',
    'all_headers',
})
_MAX_STRING_LENGTH = 50_000


def wants_verbose_trace(user) -> bool:
    """Returns True when the user should get full payload persistence."""
    return bool(user and getattr(user, 'debug_trace', False))


def redact_sensitive_url(url: str) -> str:
    """Redacts API keys from provider URLs before persistence."""
    return re.sub(r'([?&]key=)[^&]+', r'\1[REDACTED]', url or '')


def prepare_payload_for_storage(data: Any, *, verbose: bool) -> Any:
    """Strips HTML and truncates large strings unless verbose trace is enabled."""
    if verbose or data is None:
        return data
    return _sanitize_payload(data)


def _sanitize_payload(value: Any) -> Any:
    if isinstance(value, dict):
        sanitized = {}
        for key, nested in value.items():
            if key.lower() in _VERBOSE_OMIT_KEYS:
                sanitized[key] = '[omitted]'
            else:
                sanitized[key] = _sanitize_payload(nested)
        return sanitized
    if isinstance(value, list):
        return [_sanitize_payload(item) for item in value]
    if isinstance(value, str) and len(value) > _MAX_STRING_LENGTH:
        return f"{value[:_MAX_STRING_LENGTH]}...[truncated]"
    return value


def record_external_call(
    *,
    user=None,
    provider: str,
    operation: str,
    status: str,
    request_body: dict | None = None,
    response_body: dict | None = None,
    http_status: int | None = None,
    duration_ms: int | None = None,
    error_message: str = '',
    scraping_job=None,
    chat_session=None,
    verbose_trace: bool | None = None,
) -> ExternalServiceCall | None:
    """Persists an external provider exchange."""
    if user is None and scraping_job is not None:
        user = scraping_job.config.user
    if verbose_trace is None:
        verbose_trace = wants_verbose_trace(user)

    try:
        return ExternalServiceCall.objects.create(
            user=user,
            scraping_job=scraping_job,
            chat_session=chat_session,
            provider=provider,
            operation=operation,
            status=status,
            http_status=http_status,
            duration_ms=duration_ms,
            verbose_trace=verbose_trace,
            request_body=prepare_payload_for_storage(request_body or {}, verbose=verbose_trace),
            response_body=prepare_payload_for_storage(response_body or {}, verbose=verbose_trace),
            error_message=error_message[:4000],
        )
    except Exception as exc:
        logger.warning("Failed to persist external service call: %s", exc)
        return None


def _gemini_retry_kind(exc: Exception) -> str | None:
    """Returns the retry bucket for a Gemini request failure, if any."""
    if isinstance(exc, (requests.Timeout, requests.ConnectTimeout, requests.ReadTimeout)):
        return 'timeout'
    response = getattr(exc, 'response', None)
    if response is not None and response.status_code == 503:
        return '503'
    return None


def _gemini_generate_content_attempt(
    *,
    user,
    operation: str,
    payload: dict,
    timeout: int,
    scraping_job=None,
    chat_session=None,
) -> dict:
    """Executes a single Gemini generateContent request and records the exchange."""
    api_key = os.getenv('GEMINI_API_KEY') or getattr(settings, 'GEMINI_API_KEY', None)
    model = settings.GEMINI_LLM_MODEL
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{model}:generateContent?key={api_key}"
    )
    verbose = wants_verbose_trace(user)
    request_log = {
        'model': model,
        'endpoint': redact_sensitive_url(url),
        'payload': copy.deepcopy(payload),
    }

    started = time.monotonic()
    status = ExternalServiceCall.Status.ERROR
    http_status = None
    response_data: dict = {}
    error_message = ''

    try:
        response = requests.post(
            url,
            json=payload,
            headers={'Content-Type': 'application/json'},
            timeout=timeout,
        )
        http_status = response.status_code
        response.raise_for_status()
        response_data = response.json()
        status = ExternalServiceCall.Status.SUCCESS
        return response_data
    except Exception as exc:
        error_message = str(exc)
        response = getattr(exc, 'response', None)
        if response is not None:
            http_status = response.status_code
            try:
                response_data = response.json()
            except Exception:
                response_data = {'raw_text': response.text[:_MAX_STRING_LENGTH]}
        raise
    finally:
        duration_ms = int((time.monotonic() - started) * 1000)
        record_external_call(
            user=user,
            provider=ExternalServiceCall.Provider.GEMINI,
            operation=operation,
            status=status,
            http_status=http_status,
            duration_ms=duration_ms,
            request_body=request_log,
            response_body=response_data,
            error_message=error_message,
            scraping_job=scraping_job,
            chat_session=chat_session,
            verbose_trace=verbose,
        )


def call_gemini_generate_content(
    *,
    user,
    operation: str,
    payload: dict,
    timeout: int = 10,
    scraping_job=None,
    chat_session=None,
) -> dict:
    """Calls Gemini generateContent with configurable retries for timeout and 503 errors."""
    from apps.platform.selectors import gemini_retry_settings_get

    retry_settings = gemini_retry_settings_get()
    max_timeout_retries = retry_settings["retry_max_on_timeout"]
    max_503_retries = retry_settings["retry_max_on_503"]
    retry_delay = retry_settings["retry_delay_seconds"]

    timeout_retries = 0
    unavailable_retries = 0

    while True:
        try:
            return _gemini_generate_content_attempt(
                user=user,
                operation=operation,
                payload=payload,
                timeout=timeout,
                scraping_job=scraping_job,
                chat_session=chat_session,
            )
        except Exception as exc:
            retry_kind = _gemini_retry_kind(exc)
            if retry_kind == 'timeout' and timeout_retries < max_timeout_retries:
                timeout_retries += 1
                logger.warning(
                    "[GEMINI] Timeout on %s (%s/%s retries). Retrying in %.1fs...",
                    operation,
                    timeout_retries,
                    max_timeout_retries,
                    retry_delay,
                )
                if retry_delay:
                    time.sleep(retry_delay)
                continue
            if retry_kind == '503' and unavailable_retries < max_503_retries:
                unavailable_retries += 1
                logger.warning(
                    "[GEMINI] 503 on %s (%s/%s retries). Retrying in %.1fs...",
                    operation,
                    unavailable_retries,
                    max_503_retries,
                    retry_delay,
                )
                if retry_delay:
                    time.sleep(retry_delay)
                continue
            raise
