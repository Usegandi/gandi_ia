from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from django.test import override_settings
from unittest.mock import patch, MagicMock
import uuid

from apps.scrapers.models import ScraperConfig, ScrapingJob, ScrapingResult
from apps.profiles.models import ProfessionalProfile

User = get_user_model()

class WebhookViewsTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="testuser", email="test@test.com", password="password")
        self.profile = ProfessionalProfile.objects.create(
            user=self.user,
            title="Dev"
        )
        self.config = ScraperConfig.objects.create(
            user=self.user,
            profile=self.profile,
            name="Test Local Config",
            keywords="Restaurantes",
            location="CABA",
            search_type=ScraperConfig.SearchType.LOCAL
        )
        self.job = ScrapingJob.objects.create(
            config=self.config,
            status=ScrapingJob.Status.RUNNING
        )

    def test_webhook_receive_post_success(self):
        url = reverse('scraping-webhook-receive', kwargs={
            'source_slug': 'google-maps',
            'job_id': self.job.id
        })
        
        payload = {
            "status": "COMPLETED",
            "logs": [{"level": "INFO", "message": "Done"}],
            "results": []
        }
        
        response = self.client.post(url, payload, format='json', HTTP_X_API_KEY='dummy-key-for-now')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {"status": "received"})
        
        self.job.refresh_from_db()
        self.assertEqual(self.job.status, ScrapingJob.Status.COMPLETED)

    def test_webhook_receive_job_not_found(self):
        random_uuid = uuid.uuid4()
        url = reverse('scraping-webhook-receive', kwargs={
            'source_slug': 'google-maps',
            'job_id': random_uuid
        })
        
        response = self.client.post(url, {}, format='json', HTTP_X_API_KEY='dummy-key-for-now')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_webhook_receive_unauthorized_without_api_key(self):
        url = reverse('scraping-webhook-receive', kwargs={
            'source_slug': 'web',
            'job_id': self.job.id,
        })
        response = self.client.post(url, {"status": "COMPLETED"}, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    @override_settings(CELERY_TASK_ALWAYS_EAGER=True, CELERY_TASK_EAGER_PROPAGATES=True)
    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_webhook_persists_web_fields_on_scraping_result(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [{
                "content": {
                    "parts": [{
                        "text": (
                            '{"rol_match_coefficient": 1.0, "keyword_intent_density": 0.90, '
                            '"detected_industry_affinity": 0.80, "justification_summary": "Ok"}'
                        )
                    }]
                }
            }]
        }
        mock_post.return_value = mock_response

        url = reverse('scraping-webhook-receive', kwargs={
            'source_slug': 'web',
            'job_id': self.job.id,
        })
        payload = {
            "status": "RUNNING",
            "results": [{
                "title": "Frontend React",
                "url": "https://example.com/jobs/frontend",
                "description": "React freelance opportunity.",
                "location": "Remoto",
            }],
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            response = self.client.post(
                url,
                payload,
                format='json',
                HTTP_X_API_KEY='dummy-key-for-now',
            )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        stored = ScrapingResult.objects.get(job=self.job)
        self.assertEqual(stored.title, "Frontend React")
        self.assertEqual(stored.source_url, "https://example.com/jobs/frontend")
        self.assertEqual(stored.description, "React freelance opportunity.")
        self.assertEqual(stored.location, "Remoto")
