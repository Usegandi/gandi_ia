"""
Sentry testing API views.
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
import requests
from django.conf import settings

class DjangoSentryTestView(APIView):
    """
    API view that deliberately raises an exception to verify Django Sentry integration.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs) -> Response:
        """
        Triggers a ValueError exception.
        """
        raise ValueError("Deliberate Django Sentry Integration Test Error.")

class ScraperSentryTestView(APIView):
    """
    API view that calls the FastAPI scraper's test route to verify Scraper Sentry integration.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs) -> Response:
        """
        Securely proxies a test request to the FastAPI scraper service.
        """
        # Call FastAPI scraper service via internally configured URL
        scraper_url = f"{settings.SCRAPER_SERVICE_URL}/api/sentry-test"
        headers = {"X-API-Key": settings.SCRAPER_API_KEY}
        
        try:
            response = requests.post(scraper_url, headers=headers, timeout=10)
            return Response({
                "status": "forwarded",
                "scraper_status_code": response.status_code,
                "scraper_response": response.text
            })
        except requests.exceptions.RequestException as exc:
            return Response({
                "status": "failed_to_forward",
                "error": str(exc)
            }, status=500)


from apps.common.selectors import SentryDiagnosticsSelector

class SentryDiagnosticsView(APIView):
    """
    API view that returns the health and configuration diagnostics for the backend Sentry SDK.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs) -> Response:
        """
        Executes and returns the Sentry configuration diagnostics.
        """
        selector = SentryDiagnosticsSelector()
        diagnostics_data = selector.get_diagnostics()
        return Response(diagnostics_data)
