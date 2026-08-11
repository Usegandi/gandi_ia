from typing import Any

GOOGLE_SEARCH_STORE_CREDITS = 10


def _header_value(headers: dict, name: str) -> str | None:
    target = name.lower()
    for key, value in headers.items():
        if key.lower() == target:
            return value
    return None


def extract_scrapingbee_provider_meta(
    response: Any | None,
    *,
    operation: str | None = None,
) -> dict:
    """Extracts ScrapingBee credit cost, Spb-* headers and response headers."""
    if response is None:
        return {
            "credits_cost": None,
            "credits_cost_estimated": None,
            "headers": {},
            "all_headers": {},
        }

    headers = dict(getattr(response, "headers", {}) or {})
    spb_headers = {
        key: value
        for key, value in headers.items()
        if key.lower().startswith("spb-")
    }
    cost_raw = _header_value(headers, "spb-cost")
    credits_cost = None
    if cost_raw is not None:
        try:
            credits_cost = int(cost_raw)
        except (TypeError, ValueError):
            credits_cost = cost_raw

    credits_cost_estimated = None
    if credits_cost is None and operation == "GOOGLE_SEARCH":
        credits_cost_estimated = GOOGLE_SEARCH_STORE_CREDITS

    return {
        "credits_cost": credits_cost,
        "credits_cost_estimated": credits_cost_estimated,
        "headers": spb_headers,
        "all_headers": headers,
    }


def build_traced_response_body(
    *,
    data: dict,
    response: Any | None,
    operation: str | None = None,
) -> dict:
    """Wraps provider payload with ScrapingBee metadata for persistence."""
    return {
        "data": data,
        "provider_meta": extract_scrapingbee_provider_meta(response, operation=operation),
    }
