import logging
from django.core.cache import cache

from apps.platform.models import PlatformConfig
from apps.platform.defaults import (
    DEFAULT_SITE_NAME,
    DEFAULT_ASSISTANT_NAME,
    DEFAULT_SITE_TAGLINE,
    DEFAULT_CHAT_OPENING_MESSAGE,
)

logger = logging.getLogger(__name__)
from apps.platform.utils import (
    format_platform_text,
    resolve_gemini_settings,
    resolve_pagination,
    resolve_plan_credits,
    resolve_scraper_defaults,
    resolve_ui_texts,
)

CACHE_KEY = "platform_config_v1"
CACHE_TIMEOUT = 300


def platform_config_get() -> PlatformConfig:
    """Returns the singleton platform config with short-lived caching."""
    cached = cache.get(CACHE_KEY)
    if cached is not None:
        return cached
    config = PlatformConfig.load()
    cache.set(CACHE_KEY, config, CACHE_TIMEOUT)
    return config


def platform_config_invalidate() -> None:
    cache.delete(CACHE_KEY)


def gemini_retry_settings_get() -> dict:
    """Returns Gemini retry settings from platform configuration."""
    config = platform_config_get()
    return resolve_gemini_settings(config.gemini_settings)


def platform_config_public_dict(*, request=None) -> dict:
    """Builds the public API payload with resolved texts and defaults."""
    config = platform_config_get()
    site_name = config.site_name or DEFAULT_SITE_NAME
    assistant_name = config.assistant_name or DEFAULT_ASSISTANT_NAME
    logo_url = None
    if config.logo:
        try:
            if config.logo.storage.exists(config.logo.name):
                logo_url = config.logo.url
                if request is not None:
                    logo_url = request.build_absolute_uri(logo_url)
        except Exception as e:
            logger.warning("Error checking logo existence in storage: %s", e)

    return {
        "site_name": site_name,
        "assistant_name": assistant_name,
        "site_tagline": format_platform_text(
            config.site_tagline or DEFAULT_SITE_TAGLINE, site_name=site_name, assistant_name=assistant_name
        ),
        "logo_url": logo_url,
        "chat_opening_message": format_platform_text(
            config.chat_opening_message or DEFAULT_CHAT_OPENING_MESSAGE, site_name=site_name, assistant_name=assistant_name
        ),
        "scraper_defaults": resolve_scraper_defaults(config.scraper_defaults),
        "ui_texts": resolve_ui_texts(
            stored=config.ui_texts, site_name=site_name, assistant_name=assistant_name
        ),
        "default_user_credits": resolve_plan_credits(config.plan_credits)["free"],
        "plan_credits": resolve_plan_credits(config.plan_credits),
        "pagination": resolve_pagination(config.pagination),
        "updated_at": config.updated_at.isoformat() if config.updated_at else None,
    }
