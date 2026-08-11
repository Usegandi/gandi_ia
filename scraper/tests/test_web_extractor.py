import pytest
import httpx
from unittest.mock import patch, AsyncMock
from schemas.scrape_schemas import UniversalScrapeRequest
from services.web_extractor import WebExtractorService, extract_contacts_from_html

class MockResponse:
    def __init__(self, text, status_code):
        self.text = text
        self.status_code = status_code

@pytest.mark.asyncio
async def test_web_extractor_success():
    """
    Verify that WebExtractorService parses organic results from ScrapingBee and notifies webhook.
    """
    request = UniversalScrapeRequest(
        job_id="test-job-uuid",
        keywords="React developers spain",
        source="web",
        limit=10,
        webhook_url="http://core:8000/webhook-test"
    )

    service = WebExtractorService(request.webhook_url)

    mock_scrapingbee_response = {
        "body": {
            "organic_results": [
                {
                    "title": "React developer opportunity",
                    "url": "https://example.com/job/1",
                    "description": "We are looking for a remote React Developer based in Spain."
                },
                {
                    "title": "Senior Frontend Developer",
                    "url": "https://example.com/job/2",
                    "description": "Seeking experienced frontend developer with React expertise."
                }
            ]
        }
    }

    # Mock the ScrapingBeeConnector.google_search and httpx.AsyncClient.get
    with patch("services.scrapingbee_service.ScrapingBeeConnector.google_search", new_callable=AsyncMock) as mock_google_search, \
         patch("services.notifier.WebhookNotifier.send_update", new_callable=AsyncMock) as mock_notifier, \
         patch("httpx.AsyncClient.get", new_callable=AsyncMock) as mock_get, \
         patch("os.getenv", return_value="fake-scrapingbee-key"):
        
        mock_google_search.return_value = mock_scrapingbee_response
        mock_get.return_value = MockResponse("", 404) # Simulates landing pages not found/no enrichment
        
        results = await service.scrape(request)

        # 1. Verify results are correctly mapped
        assert len(results) == 2
        assert results[0]["title"] == "React developer opportunity"
        assert results[0]["url"] == "https://example.com/job/1"
        assert results[0]["description"] == "We are looking for a remote React Developer based in Spain."
        assert results[0]["location"] == ""

        # 2. Verify notifier was called to send updates
        assert mock_notifier.call_count >= 2
        
        # Verify ScrapingBee connector was queried with correct parameters
        mock_google_search.assert_called_once_with(
            "React developers spain",
            page=1,
            job_id="test-job-uuid",
        )


@pytest.mark.asyncio
async def test_web_extractor_runs_multiple_queries_and_dedupes_urls():
    request = UniversalScrapeRequest(
        job_id="test-job-uuid",
        keywords="React developers",
        search_queries=[
            "React developers spain",
            "Frontend freelance remote",
        ],
        source="web",
        limit=10,
        webhook_url="http://core:8000/webhook-test",
    )

    service = WebExtractorService(request.webhook_url)
    shared_url = "https://example.com/job/shared"
    responses = [
        {
            "organic_results": [
                {"title": "Shared job", "url": shared_url, "description": "A"},
                {"title": "Query 1 only", "url": "https://example.com/job/1", "description": "B"},
            ]
        },
        {
            "organic_results": [
                {"title": "Shared job duplicate", "url": shared_url, "description": "C"},
                {"title": "Query 2 only", "url": "https://example.com/job/2", "description": "D"},
            ]
        },
    ]

    with patch("services.scrapingbee_service.ScrapingBeeConnector.google_search", new_callable=AsyncMock) as mock_google_search, \
         patch("services.notifier.WebhookNotifier.send_update", new_callable=AsyncMock), \
         patch("httpx.AsyncClient.get", new_callable=AsyncMock) as mock_get, \
         patch("os.getenv", return_value="fake-scrapingbee-key"):
        mock_google_search.side_effect = responses
        mock_get.return_value = MockResponse("", 404)
        results = await service.scrape(request)

    assert len(results) == 3
    urls = {item["url"] for item in results}
    assert shared_url in urls
    assert "https://example.com/job/1" in urls
    assert "https://example.com/job/2" in urls
    assert mock_google_search.call_count == 2


@pytest.mark.asyncio
async def test_web_extractor_does_not_copy_search_location_to_results():
    """Each result must not inherit the search config location."""
    request = UniversalScrapeRequest(
        job_id="test-job-uuid",
        keywords="React developers",
        source="web",
        location="Buenos Aires",
        limit=10,
        webhook_url="http://core:8000/webhook-test",
    )

    service = WebExtractorService(request.webhook_url)
    mock_response_data = {
        "organic_results": [
            {
                "title": "React Job",
                "url": "https://example.com/job",
                "description": "Hiring in Berlin.",
            }
        ]
    }

    with patch("services.scrapingbee_service.ScrapingBeeConnector.google_search", new_callable=AsyncMock) as mock_google_search, \
         patch("services.notifier.WebhookNotifier.send_update", new_callable=AsyncMock), \
         patch("httpx.AsyncClient.get", new_callable=AsyncMock) as mock_get, \
         patch("os.getenv", return_value="fake-scrapingbee-key"):
        
        mock_google_search.return_value = mock_response_data
        mock_get.return_value = MockResponse("", 404)
        results = await service.scrape(request)

    assert results[0]["location"] == ""
    assert results[0]["location"] != request.location


def test_extract_contacts_from_html():
    """
    Test extraction of email, phone, and social networks from mock HTML.
    """
    html = """
    <html>
        <body>
            <p>Welcome to our company. Contact us at info@example.com or support@company.org.</p>
            <p>Call us at +34 600 123 456 or via landline at 91 123 45 67.</p>
            <a href="mailto:sales@example.com">Send us a sales inquiry</a>
            <a href="tel:+34600999999">Direct phone</a>
            <a href="https://www.linkedin.com/company/example-corp">LinkedIn Profile</a>
            <a href="https://facebook.com/examplecorp">Facebook Page</a>
            <a href="https://twitter.com/examplecorp">Twitter Profile</a>
            <a href="https://instagram.com/examplecorp">Instagram</a>
            <a href="https://youtube.com/c/examplecorp">YouTube channel</a>
        </body>
    </html>
    """
    
    contacts = extract_contacts_from_html(html)
    
    # Assert mailto: and text emails are extracted, and sorted.
    # Primary email should be the first sorted email. Sorted list: ['info@example.com', 'sales@example.com', 'support@company.org']
    assert contacts["email"] == "info@example.com"
    assert "sales@example.com" in contacts["emails"]
    assert "support@company.org" in contacts["emails"]
    
    # Assert tel: phone number is extracted.
    assert contacts["phone"] == "+34600999999"
    assert "+34600999999" in contacts["phones"]
    
    # Assert social links
    assert contacts["social_links"]["linkedin"] == "https://www.linkedin.com/company/example-corp"
    assert contacts["social_links"]["facebook"] == "https://facebook.com/examplecorp"
    assert contacts["social_links"]["twitter"] == "https://twitter.com/examplecorp"
    assert contacts["social_links"]["instagram"] == "https://instagram.com/examplecorp"
    assert contacts["social_links"]["youtube"] == "https://youtube.com/c/examplecorp"


@pytest.mark.asyncio
async def test_web_extractor_enrichment_success():
    """
    Verify that WebExtractorService fetches landing pages and enriches results.
    """
    request = UniversalScrapeRequest(
        job_id="test-job-uuid",
        keywords="React developers",
        source="web",
        limit=1,
        webhook_url="http://core:8000/webhook-test"
    )

    service = WebExtractorService(request.webhook_url)

    mock_scrapingbee_response = {
        "organic_results": [
            {
                "title": "React developer",
                "url": "https://example.com/careers",
                "description": "We are hiring."
            }
        ]
    }

    mock_html = """
    <html>
        <body>
            <p>Mail us at hello@example.com</p>
            <a href="https://linkedin.com/company/example">LinkedIn</a>
        </body>
    </html>
    """

    with patch("services.scrapingbee_service.ScrapingBeeConnector.google_search", new_callable=AsyncMock) as mock_google_search, \
         patch("services.notifier.WebhookNotifier.send_update", new_callable=AsyncMock), \
         patch("httpx.AsyncClient.get", new_callable=AsyncMock) as mock_get, \
         patch("os.getenv", return_value="fake-scrapingbee-key"):
        
        mock_google_search.return_value = mock_scrapingbee_response
        mock_get.return_value = MockResponse(mock_html, 200)
        
        results = await service.scrape(request)

        assert len(results) == 1
        assert results[0]["email"] == "hello@example.com"
        assert results[0]["metadata"]["emails"] == ["hello@example.com"]
        assert results[0]["metadata"]["linkedin"] == "https://linkedin.com/company/example"
        assert results[0]["metadata"]["twitter"] == ""


@pytest.mark.asyncio
async def test_web_extractor_sets_empty_metadata_when_fetch_fails():
    request = UniversalScrapeRequest(
        job_id="test-job-uuid",
        keywords="React developers",
        source="web",
        limit=1,
        webhook_url="http://core:8000/webhook-test",
    )

    service = WebExtractorService(request.webhook_url)
    mock_scrapingbee_response = {
        "organic_results": [{
            "title": "Blocked page",
            "url": "https://example.com/blocked",
            "description": "Login required.",
        }]
    }

    with patch("services.scrapingbee_service.ScrapingBeeConnector.google_search", new_callable=AsyncMock) as mock_google_search, \
         patch("services.notifier.WebhookNotifier.send_update", new_callable=AsyncMock), \
         patch("httpx.AsyncClient.get", new_callable=AsyncMock) as mock_get, \
         patch("os.getenv", return_value="fake-scrapingbee-key"):

        mock_google_search.return_value = mock_scrapingbee_response
        mock_get.return_value = MockResponse("", 403)

        results = await service.scrape(request)

        assert len(results) == 1
        assert results[0]["metadata"]["emails"] == []
        assert results[0]["metadata"]["phones"] == []
        assert results[0]["metadata"]["linkedin"] == ""
