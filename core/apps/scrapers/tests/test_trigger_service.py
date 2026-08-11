from django.test import TestCase
from django.contrib.auth import get_user_model
from unittest.mock import patch, MagicMock

from apps.scrapers.models import ScraperConfig, ScrapingJob
from apps.profiles.models import ProfessionalProfile
from apps.scrapers.services.trigger_service import trigger_scraping_job, dispatch_scraping_job
import requests

User = get_user_model()

class TriggerServiceTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="testuser", email="test@test.com", password="password")
        self.profile = ProfessionalProfile.objects.create(
            user=self.user,
            title="Dev"
        )
        self.config = ScraperConfig.objects.create(
            user=self.user,
            profile=self.profile,
            name="Test Web Config",
            keywords="React, freelance",
            role="Frontend Developer",
            location="Remoto",
            search_type=ScraperConfig.SearchType.WEB
        )

    @patch('apps.scrapers.tasks.dispatch_scraping_job_task')
    def test_trigger_scraping_job_enqueues_dispatch(self, mock_dispatch_task):
        job = trigger_scraping_job(config=self.config)

        self.assertEqual(job.config, self.config)
        self.assertEqual(job.status, ScrapingJob.Status.PENDING)
        self.assertIsNotNone(job.started_at)
        mock_dispatch_task.delay.assert_called_once_with(str(job.id))

    @patch('apps.scrapers.services.ai_service.optimize_search_queries')
    @patch('apps.scrapers.services.trigger_service.requests.post')
    def test_dispatch_scraping_job_success(self, mock_post, mock_optimize):
        mock_response = MagicMock()
        mock_response.status_code = 202
        mock_post.return_value = mock_response
        mock_optimize.return_value = ["React freelance optimized"]

        job = ScrapingJob.objects.create(
            config=self.config,
            status=ScrapingJob.Status.PENDING,
        )

        dispatch_scraping_job(job_id=str(job.id))

        job.refresh_from_db()
        self.assertEqual(job.status, ScrapingJob.Status.RUNNING)
        self.assertEqual(job.optimized_query, "React freelance optimized")
        self.assertEqual(job.optimized_queries, ["React freelance optimized"])

        mock_post.assert_called_once()
        args, kwargs = mock_post.call_args
        self.assertIn('/scrape', args[0])
        self.assertEqual(kwargs['json']['source'], "web")
        self.assertEqual(kwargs['json']['keywords'], "React freelance optimized")
        self.assertEqual(kwargs['json']['search_queries'], ["React freelance optimized"])
        self.assertEqual(kwargs['json']['location'], "Remoto")
        self.assertIn(str(job.id), kwargs['json']['webhook_url'])
        self.assertIn('X-API-Key', kwargs['headers'])
        self.assertEqual(kwargs['headers']['X-API-Key'], 'dummy-key-for-now')

    @patch('apps.scrapers.services.ai_service.optimize_search_queries')
    @patch('apps.scrapers.services.trigger_service.requests.post')
    def test_dispatch_scraping_job_failure(self, mock_post, mock_optimize):
        mock_post.side_effect = requests.RequestException("Connection error")
        mock_optimize.return_value = ["React freelance"]

        job = ScrapingJob.objects.create(
            config=self.config,
            status=ScrapingJob.Status.PENDING,
        )

        dispatch_scraping_job(job_id=str(job.id))

        job.refresh_from_db()
        self.assertEqual(job.status, ScrapingJob.Status.FAILED)
        self.assertIn("Connection error", job.error_message)
        self.assertIsNotNone(job.completed_at)

    def test_trigger_scraping_job_rejects_incomplete_config(self):
        incomplete = ScraperConfig.objects.create(
            user=self.user,
            profile=self.profile,
            name="Incomplete",
            keywords="solo",
            role="Marketing",
            location="",
            search_type=ScraperConfig.SearchType.WEB,
            is_draft=True,
        )

        with self.assertRaises(ValueError) as ctx:
            trigger_scraping_job(config=incomplete)

        self.assertIn("no está lista", str(ctx.exception))
        incomplete.refresh_from_db()
        self.assertTrue(incomplete.is_draft)
        self.assertEqual(ScrapingJob.objects.count(), 0)

    @patch('apps.scrapers.tasks.dispatch_scraping_job_task')
    def test_trigger_scraping_job_rejects_missing_location(self, mock_dispatch_task):
        self.config.location = ""
        self.config.save(update_fields=['location'])

        with self.assertRaises(ValueError):
            trigger_scraping_job(config=self.config)

        mock_dispatch_task.delay.assert_not_called()

