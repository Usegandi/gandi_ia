from unittest.mock import MagicMock

from services.provider_trace import (
    GOOGLE_SEARCH_STORE_CREDITS,
    build_traced_response_body,
    extract_scrapingbee_provider_meta,
)


def test_extract_scrapingbee_provider_meta_reads_spb_cost_header():
    response = MagicMock()
    response.headers = {
        "Spb-cost": "10",
        "Spb-initial-status-code": "200",
        "Content-Type": "application/json",
    }

    meta = extract_scrapingbee_provider_meta(response)

    assert meta["credits_cost"] == 10
    assert meta["headers"] == {
        "Spb-cost": "10",
        "Spb-initial-status-code": "200",
    }


def test_extract_scrapingbee_provider_meta_estimates_google_search_cost():
    response = MagicMock()
    response.headers = {"Content-Type": "application/json"}

    meta = extract_scrapingbee_provider_meta(response, operation="GOOGLE_SEARCH")

    assert meta["credits_cost"] is None
    assert meta["credits_cost_estimated"] == GOOGLE_SEARCH_STORE_CREDITS


def test_build_traced_response_body_wraps_payload_and_meta():
    response = MagicMock()
    response.headers = {"Spb-cost": "5"}

    traced = build_traced_response_body(
        data={"organic_results": [{"title": "Lead"}]},
        response=response,
        operation="GOOGLE_SEARCH",
    )

    assert traced["data"]["organic_results"][0]["title"] == "Lead"
    assert traced["provider_meta"]["credits_cost"] == 5
