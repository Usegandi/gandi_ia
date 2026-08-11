"""
Tests for Sentry test endpoints.
"""
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from unittest import mock
from django.contrib.auth import get_user_model

User = get_user_model()

class SentryEndpointsTest(APITestCase):
    """
    Test suite for verifying the authentication and behaviors of Sentry testing API endpoints.
    """

    def setUp(self) -> None:
        super().setUp()
        self.user = User.objects.create_user(
            username="sentrytestuser",
            email="sentry@test.com",
            password="testpassword123"
        )
        self.django_url = reverse('common:sentry-test-django')
        self.scraper_url = reverse('common:sentry-test-scraper')

    def test_anonymous_requests_are_rejected(self) -> None:
        """
        Verify that both Sentry test endpoints require authentication.
        """
        response_django = self.client.post(self.django_url)
        self.assertEqual(response_django.status_code, status.HTTP_401_UNAUTHORIZED)

        response_scraper = self.client.post(self.scraper_url)
        self.assertEqual(response_scraper.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_django_sentry_test_raises_value_error(self) -> None:
        """
        Verify that calling the Django test endpoint raises ValueError.
        """
        self.client.force_authenticate(user=self.user)
        
        # In DRF, standard exceptions raised in APIView get captured and returned as 500
        # unless handled by a custom exception handler, but they do bubble up or result in HTTP 500.
        with self.assertRaises(ValueError):
            self.client.post(self.django_url)

    @mock.patch('requests.post')
    def test_scraper_sentry_test_proxies_correctly(self, mock_post: mock.MagicMock) -> None:
        """
        Verify that the Scraper test endpoint secure forwards requests to FastAPI scraper.
        """
        self.client.force_authenticate(user=self.user)
        
        # Configure the mock response
        mock_response = mock.MagicMock()
        mock_response.status_code = status.HTTP_200_OK
        mock_response.text = '{"status": "ok"}'
        mock_post.return_value = mock_response

        response = self.client.post(self.scraper_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        data = response.json()
        self.assertEqual(data['status'], 'forwarded')
        self.assertEqual(data['scraper_status_code'], 200)
        self.assertEqual(data['scraper_response'], '{"status": "ok"}')

        # Verify requests.post was called with api key headers
        mock_post.assert_called_once()
        args, kwargs = mock_post.call_args
        self.assertIn('X-API-Key', kwargs['headers'])

    def test_sentry_diagnostics_returns_data(self) -> None:
        """
        Verify that Sentry diagnostics endpoint returns structured health data.
        """
        # Anonymous request is rejected
        diagnostics_url = reverse('common:sentry-diagnostics')
        response_anon = self.client.get(diagnostics_url)
        self.assertEqual(response_anon.status_code, status.HTTP_401_UNAUTHORIZED)

        # Authenticated request returns configuration data
        self.client.force_authenticate(user=self.user)
        response = self.client.get(diagnostics_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        data = response.json()
        self.assertIn('sentry_configured', data)
        self.assertIn('masked_dsn', data)
        self.assertIn('environment', data)
        self.assertIn('sdk_version', data)
        self.assertIn('dns_resolved', data)
        self.assertIn('connection_success', data)
