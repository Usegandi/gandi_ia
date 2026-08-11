import logging
import os

import httpx

logger = logging.getLogger(__name__)


async def log_external_call_to_core(
    *,
    job_id: str | None,
    provider: str,
    operation: str,
    status: str,
    request_body: dict,
    response_body: dict | None = None,
    http_status: int | None = None,
    duration_ms: int | None = None,
    error_message: str = "",
) -> None:
    """Persists a scraper-side external call in Django."""
    if not job_id:
        return

    core_url = os.getenv("CORE_API_URL", "http://core:8000").rstrip("/")
    api_key = os.getenv("SCRAPER_API_KEY", "")
    endpoint = f"{core_url}/api/scrapers/external-calls/"
    payload = {
        "job_id": job_id,
        "provider": provider,
        "operation": operation,
        "status": status,
        "http_status": http_status,
        "duration_ms": duration_ms,
        "request_body": request_body,
        "response_body": response_body or {},
        "error_message": error_message,
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                endpoint,
                json=payload,
                headers={"X-API-Key": api_key},
                timeout=10.0,
            )
            response.raise_for_status()
    except Exception as exc:
        logger.warning("Failed to log external call to core: %s", exc)
