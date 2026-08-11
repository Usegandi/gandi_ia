from django.db.models import Count
from typing import Iterable
from apps.scrapers.models import ScraperConfig, ScrapingJob, ScrapingResult, ScrapingLog, ExternalServiceCall
from apps.scrapers.models.chat_models import ScraperChatSession, ScraperChatMessage
from django.contrib.auth import get_user_model

User = get_user_model()

def scraper_config_list(*, user: User, for_results_filter: bool = False) -> Iterable[ScraperConfig]:
    """Returns scraper configs for a user; optionally only those with saved job results."""
    if for_results_filter:
        return (
            ScraperConfig.objects.filter(user=user, job_results__isnull=False)
            .annotate(results_count=Count('job_results', distinct=True))
            .select_related('profile')
            .order_by('-results_count', 'name')
        )
    return ScraperConfig.objects.filter(user=user, is_archived=False).select_related('profile')

def scraper_config_get_by_id(*, user: User, config_id: int) -> ScraperConfig:
    """
    Returns a scraper config by ID for a specific user.
    """
    return ScraperConfig.objects.select_related('profile').get(user=user, id=config_id)

def scraping_job_list(*, user: User, config_id: int = None) -> Iterable[ScrapingJob]:
    queryset = (
        ScrapingJob.objects.filter(config__user=user)
        .select_related('config', 'config__profile')
        .annotate(results_count=Count('items'))
        .order_by('-created_at')
    )
    if config_id:
        queryset = queryset.filter(config_id=config_id)
    return queryset

def _scraping_job_queryset():
    return (
        ScrapingJob.objects.select_related('config', 'config__profile')
        .prefetch_related('config__profile__skills')
        .annotate(results_count=Count('items'))
    )


def scraping_job_get(*, user: User, job_id) -> ScrapingJob:
    queryset = _scraping_job_queryset()
    if user.is_staff:
        return queryset.get(id=job_id)
    return queryset.get(id=job_id, config__user=user)

def scraping_result_job_list(*, user: User, job_id) -> Iterable[ScrapingResult]:
    queryset = ScrapingResult.objects.filter(job_id=job_id)
    if not user.is_staff:
        queryset = queryset.filter(job__config__user=user)
    return queryset

def scraping_log_job_list(*, user: User, job_id) -> Iterable[ScrapingLog]:
    queryset = ScrapingLog.objects.filter(job_id=job_id)
    if not user.is_staff:
        queryset = queryset.filter(job__config__user=user)
    return queryset

def external_service_call_job_list(*, user: User, job_id) -> Iterable[ExternalServiceCall]:
    if not user.is_staff:
        return ExternalServiceCall.objects.none()
    return (
        ExternalServiceCall.objects.filter(scraping_job_id=job_id)
        .select_related('user', 'chat_session')
        .order_by('created_at')
    )


def _gemini_usage_totals(response_body: dict) -> tuple[int, int, int]:
    """Extracts prompt, output and total token counts from a Gemini response body."""
    meta = response_body.get('usageMetadata') or {}
    prompt = int(meta.get('promptTokenCount') or 0)
    output = int(meta.get('candidatesTokenCount') or 0)
    total = int(meta.get('totalTokenCount') or (prompt + output))
    return prompt, output, total


def scraping_job_chat_preview_dict(*, job: ScrapingJob) -> dict:
    """Returns chat messages and Gemini usage up to job execution time."""
    cutoff = job.started_at or job.created_at
    empty = {
        'session_id': None,
        'cutoff_at': cutoff.isoformat() if cutoff else None,
        'user_messages': 0,
        'assistant_messages': 0,
        'prompt_tokens': 0,
        'output_tokens': 0,
        'total_tokens': 0,
        'messages': [],
    }
    session = ScraperChatSession.objects.filter(config=job.config).first()
    if not session:
        return empty

    messages_qs = session.messages.filter(created_at__lte=cutoff).order_by('created_at')
    prompt_tokens = output_tokens = total_tokens = 0
    for call in ExternalServiceCall.objects.filter(
        chat_session=session,
        provider=ExternalServiceCall.Provider.GEMINI,
        operation=ExternalServiceCall.Operation.CHAT,
        created_at__lte=cutoff,
    ):
        prompt, output, total = _gemini_usage_totals(call.response_body or {})
        prompt_tokens += prompt
        output_tokens += output
        total_tokens += total

    return {
        'session_id': session.id,
        'cutoff_at': cutoff.isoformat(),
        'user_messages': messages_qs.filter(sender=ScraperChatMessage.SenderType.USER).count(),
        'assistant_messages': messages_qs.filter(sender=ScraperChatMessage.SenderType.ASSISTANT).count(),
        'prompt_tokens': prompt_tokens,
        'output_tokens': output_tokens,
        'total_tokens': total_tokens,
        'messages': [
            {
                'id': message.id,
                'sender': message.sender,
                'content': message.content,
                'created_at': message.created_at.isoformat(),
            }
            for message in messages_qs
        ],
    }
