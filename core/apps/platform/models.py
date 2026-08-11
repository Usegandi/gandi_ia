from django.db import models

from apps.platform.defaults import (
    DEFAULT_ASSISTANT_NAME,
    DEFAULT_CHAT_OPENING_MESSAGE,
    DEFAULT_SITE_NAME,
    DEFAULT_SITE_TAGLINE,
    DEFAULT_USER_CREDITS,
)


class PlatformConfig(models.Model):
    """Singleton platform-wide settings editable from admin."""

    SINGLETON_PK = 1

    site_name = models.CharField(max_length=64, default=DEFAULT_SITE_NAME)
    assistant_name = models.CharField(max_length=64, default=DEFAULT_ASSISTANT_NAME)
    site_tagline = models.CharField(max_length=255, default=DEFAULT_SITE_TAGLINE, blank=True)
    logo = models.ImageField(upload_to="platform/", blank=True, null=True)
    chat_opening_message = models.TextField(default=DEFAULT_CHAT_OPENING_MESSAGE)
    scraper_defaults = models.JSONField(default=dict, blank=True)
    ui_texts = models.JSONField(default=dict, blank=True)
    plan_credits = models.JSONField(default=dict, blank=True)
    pagination = models.JSONField(default=dict, blank=True)
    gemini_settings = models.JSONField(default=dict, blank=True)
    default_user_credits = models.PositiveIntegerField(default=DEFAULT_USER_CREDITS)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Platform configuration"
        verbose_name_plural = "Platform configuration"

    def __str__(self) -> str:
        return f"Platform settings ({self.site_name})"

    def save(self, *args, **kwargs):
        self.pk = self.SINGLETON_PK
        super().save(*args, **kwargs)
        from apps.platform.selectors import platform_config_invalidate

        platform_config_invalidate()

    def delete(self, *args, **kwargs):
        pass

    @classmethod
    def load(cls) -> "PlatformConfig":
        obj, _ = cls.objects.get_or_create(pk=cls.SINGLETON_PK)
        return obj
