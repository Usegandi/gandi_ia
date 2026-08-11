import logging
from apps.platform.defaults import DEFAULT_UI_TEXTS
from apps.platform.models import PlatformConfig
from apps.platform.selectors import platform_config_get, platform_config_invalidate
from apps.platform.utils import deep_merge, resolve_gemini_settings, resolve_pagination, resolve_plan_credits, resolve_scraper_defaults

logger = logging.getLogger(__name__)


def platform_config_update(
    *,
    data: dict | None = None,
    logo=None,
    remove_logo: bool = False,
) -> PlatformConfig:
    """Updates singleton platform configuration."""
    config = platform_config_get()
    data = data or {}

    scalar_fields = (
        "site_name",
        "assistant_name",
        "site_tagline",
        "chat_opening_message",
    )
    for field in scalar_fields:
        if field in data:
            setattr(config, field, data[field])

    if "scraper_defaults" in data and isinstance(data["scraper_defaults"], dict):
        config.scraper_defaults = data["scraper_defaults"]

    if "ui_texts" in data and isinstance(data["ui_texts"], dict):
        config.ui_texts = data["ui_texts"]

    if "plan_credits" in data and isinstance(data["plan_credits"], dict):
        config.plan_credits = data["plan_credits"]
        config.default_user_credits = int(data["plan_credits"].get("free", config.default_user_credits))
    elif "default_user_credits" in data:
        config.default_user_credits = data["default_user_credits"]
        stored = dict(config.plan_credits or {})
        stored["free"] = data["default_user_credits"]
        config.plan_credits = stored

    if "pagination" in data and isinstance(data["pagination"], dict):
        config.pagination = data["pagination"]

    if "gemini_settings" in data and isinstance(data["gemini_settings"], dict):
        config.gemini_settings = data["gemini_settings"]

    if remove_logo and config.logo:
        config.logo.delete(save=False)
        config.logo = None
    elif logo is not None:
        if config.logo:
            config.logo.delete(save=False)
        config.logo = logo

    config.save()
    platform_config_invalidate()
    return config


def platform_config_admin_dict(*, request=None) -> dict:
    """Returns raw editable config for staff (unresolved templates in ui_texts)."""
    config = platform_config_get()
    logo_url = None
    if config.logo:
        try:
            if config.logo.storage.exists(config.logo.name):
                logo_url = config.logo.url
                if request is not None:
                    logo_url = request.build_absolute_uri(logo_url)
        except Exception as e:
            logger.warning("Error checking logo existence in storage: %s", e)

    merged_ui = deep_merge(DEFAULT_UI_TEXTS, config.ui_texts or {})
    plan_credits = resolve_plan_credits(config.plan_credits)

    return {
        "site_name": config.site_name,
        "assistant_name": config.assistant_name,
        "site_tagline": config.site_tagline,
        "logo_url": logo_url,
        "chat_opening_message": config.chat_opening_message,
        "scraper_defaults": resolve_scraper_defaults(config.scraper_defaults),
        "ui_texts": merged_ui,
        "plan_credits": plan_credits,
        "pagination": resolve_pagination(config.pagination),
        "gemini_settings": resolve_gemini_settings(config.gemini_settings),
        "default_user_credits": plan_credits["free"],
        "updated_at": config.updated_at.isoformat() if config.updated_at else None,
    }
