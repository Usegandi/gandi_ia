from rest_framework import permissions
from django.conf import settings


class ScraperWebhookPermission(permissions.BasePermission):
    """Validates scraper webhook calls using the shared SCRAPER_API_KEY."""

    def has_permission(self, request, view):
        expected_key = getattr(settings, 'SCRAPER_API_KEY', None)
        if not expected_key:
            return False
        provided_key = request.headers.get('X-API-Key') or request.headers.get('X-Api-Key')
        return provided_key == expected_key
