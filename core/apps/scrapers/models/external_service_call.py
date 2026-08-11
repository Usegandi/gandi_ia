import uuid

from django.conf import settings
from django.db import models


class ExternalServiceCall(models.Model):
    """Persists request/response payloads for external provider integrations."""

    class Provider(models.TextChoices):
        GEMINI = 'GEMINI', 'Gemini'
        SCRAPINGBEE = 'SCRAPINGBEE', 'ScrapingBee'

    class Operation(models.TextChoices):
        CHAT = 'CHAT', 'Chat'
        ENRICH_LEAD = 'ENRICH_LEAD', 'Enrich lead'
        OPTIMIZE_QUERY = 'OPTIMIZE_QUERY', 'Optimize query'
        GOOGLE_SEARCH = 'GOOGLE_SEARCH', 'Google search'

    class Status(models.TextChoices):
        SUCCESS = 'SUCCESS', 'Success'
        ERROR = 'ERROR', 'Error'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='external_service_calls',
    )
    scraping_job = models.ForeignKey(
        'scrapers.ScrapingJob',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='external_service_calls',
    )
    chat_session = models.ForeignKey(
        'scrapers.ScraperChatSession',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='external_service_calls',
    )
    provider = models.CharField(max_length=32, choices=Provider.choices)
    operation = models.CharField(max_length=32, choices=Operation.choices)
    status = models.CharField(max_length=16, choices=Status.choices)
    http_status = models.PositiveSmallIntegerField(null=True, blank=True)
    duration_ms = models.PositiveIntegerField(null=True, blank=True)
    verbose_trace = models.BooleanField(
        default=False,
        help_text="True when the user has debug_trace enabled (full payloads including HTML).",
    )
    request_body = models.JSONField(default=dict)
    response_body = models.JSONField(default=dict, blank=True)
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['provider', 'operation', '-created_at']),
            models.Index(fields=['scraping_job', '-created_at']),
        ]

    def __str__(self) -> str:
        return f"{self.provider}/{self.operation} ({self.status})"
