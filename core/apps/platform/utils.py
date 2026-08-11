from copy import deepcopy
from typing import Any

from apps.platform.defaults import DEFAULT_UI_TEXTS, DEFAULT_SCRAPER_DEFAULTS


def deep_merge(base: dict, override: dict) -> dict:
    """Recursively merges override into base."""
    result = deepcopy(base)
    for key, value in (override or {}).items():
        if isinstance(value, dict) and isinstance(result.get(key), dict):
            result[key] = deep_merge(result[key], value)
        else:
            result[key] = value
    return result


def format_platform_text(text: str, *, site_name: str, assistant_name: str) -> str:
    """Replaces {site_name} and {assistant_name} placeholders in a template."""
    return (
        text.replace("{site_name}", site_name)
        .replace("{assistant_name}", assistant_name)
    )


def resolve_ui_texts(*, stored: dict | None, site_name: str, assistant_name: str) -> dict:
    """Returns merged UI texts with placeholders resolved."""
    merged = deep_merge(DEFAULT_UI_TEXTS, stored or {})
    return _resolve_nested(merged, site_name=site_name, assistant_name=assistant_name)


def resolve_scraper_defaults(stored: dict | None) -> dict:
    """Returns scraper defaults merged with system fallbacks."""
    merged = {**DEFAULT_SCRAPER_DEFAULTS, **(stored or {})}
    if "queries_to_search" in merged:
        merged["queries_to_search"] = int(merged["queries_to_search"])
    return merged


def resolve_plan_credits(stored: dict | None) -> dict:
    """Returns plan credits merged with system fallbacks."""
    from apps.platform.defaults import DEFAULT_PLAN_CREDITS

    merged = {**DEFAULT_PLAN_CREDITS, **(stored or {})}
    return {key: int(merged[key]) for key in DEFAULT_PLAN_CREDITS}


def resolve_pagination(stored: dict | None) -> dict:
    """Returns pagination settings merged with system fallbacks."""
    from apps.platform.defaults import DEFAULT_PAGINATION

    merged = {**DEFAULT_PAGINATION, **(stored or {})}
    return {key: int(merged[key]) for key in DEFAULT_PAGINATION}


def resolve_gemini_settings(stored: dict | None) -> dict:
    """Returns Gemini API settings merged with system fallbacks."""
    from apps.platform.defaults import DEFAULT_GEMINI_SETTINGS

    merged = {**DEFAULT_GEMINI_SETTINGS, **(stored or {})}
    return {
        "retry_max_on_timeout": max(0, int(merged["retry_max_on_timeout"])),
        "retry_max_on_503": max(0, int(merged["retry_max_on_503"])),
        "retry_delay_seconds": max(0.0, float(merged["retry_delay_seconds"])),
    }


def _resolve_nested(data: Any, *, site_name: str, assistant_name: str) -> Any:
    if isinstance(data, dict):
        return {
            key: _resolve_nested(value, site_name=site_name, assistant_name=assistant_name)
            for key, value in data.items()
        }
    if isinstance(data, str):
        return format_platform_text(data, site_name=site_name, assistant_name=assistant_name)
    return data
