from django.db import models
from django.conf import settings

class ScraperChatSession(models.Model):
    """
    Model representing a chat session between a user and the AI assistant
    to configure search scrapers.
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='scraper_chat_sessions'
    )
    config = models.OneToOneField(
        'scrapers.ScraperConfig',
        on_delete=models.CASCADE,
        related_name='chat_session',
        null=True,
        blank=True,
    )
    is_complete = models.BooleanField(default=False)
    final_config = models.JSONField(
        default=dict,
        blank=True,
        help_text="The latest extracted config parameters in this session"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self) -> str:
        return f"Chat Session {self.id} for {self.user.username}"


class ScraperChatMessage(models.Model):
    """
    Model representing a single message within a scraper chat session.
    """
    class SenderType(models.TextChoices):
        USER = 'user', 'Usuario'
        ASSISTANT = 'assistant', 'Asistente'

    session = models.ForeignKey(
        ScraperChatSession,
        on_delete=models.CASCADE,
        related_name='messages'
    )
    sender = models.CharField(
        max_length=20,
        choices=SenderType.choices
    )
    content = models.TextField()
    extracted_config = models.JSONField(
        default=dict,
        blank=True,
        help_text="The config parameters parsed after this message was processed"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self) -> str:
        return f"Message {self.id} in Session {self.session.id} by {self.sender}"
