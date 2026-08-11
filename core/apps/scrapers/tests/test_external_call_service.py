from unittest.mock import MagicMock, patch

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse
import requests

from apps.platform.models import PlatformConfig
from apps.platform.selectors import platform_config_invalidate
from apps.profiles.models import ProfessionalProfile
from apps.scrapers.models import ExternalServiceCall, ScraperConfig, ScrapingJob
from apps.scrapers.services.external_call_service import (
    call_gemini_generate_content,
    prepare_payload_for_storage,
    record_external_call,
    redact_sensitive_url,
    wants_verbose_trace,
)

User = get_user_model()


class ExternalCallServiceTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='trace-user', email='trace@example.com', password='pass')
        self.debug_user = User.objects.create_user(
            username='debug-user',
            email='debug@example.com',
            password='pass',
            debug_trace=True,
        )
        self.profile = ProfessionalProfile.objects.create(user=self.user, title='Dev')
        self.config = ScraperConfig.objects.create(
            user=self.user,
            profile=self.profile,
            name='Test config',
            keywords='react, node',
            search_type=ScraperConfig.SearchType.WEB,
        )
        self.job = ScrapingJob.objects.create(config=self.config)

    def _set_gemini_retry_settings(self, **overrides):
        config = PlatformConfig.load()
        config.gemini_settings = {
            "retry_max_on_timeout": 2,
            "retry_max_on_503": 3,
            "retry_delay_seconds": 0,
            **overrides,
        }
        config.save(update_fields=["gemini_settings"])
        platform_config_invalidate()

    def test_wants_verbose_trace_only_for_debug_users(self):
        self.assertFalse(wants_verbose_trace(self.user))
        self.assertTrue(wants_verbose_trace(self.debug_user))

    def test_prepare_payload_strips_html_for_regular_users(self):
        payload = {
            'organic_results': [{'title': 'Job'}],
            'html': '<html>full page</html>',
        }
        sanitized = prepare_payload_for_storage(payload, verbose=False)
        self.assertEqual(sanitized['html'], '[omitted]')
        self.assertEqual(sanitized['organic_results'][0]['title'], 'Job')

    def test_prepare_payload_keeps_html_for_debug_users(self):
        payload = {'html': '<html>full page</html>'}
        verbose = prepare_payload_for_storage(payload, verbose=True)
        self.assertEqual(verbose['html'], '<html>full page</html>')

    def test_redact_sensitive_url(self):
        url = 'https://example.com/generateContent?key=secret-key&alt=json'
        self.assertIn('[REDACTED]', redact_sensitive_url(url))
        self.assertNotIn('secret-key', redact_sensitive_url(url))

    def test_record_external_call_persists_entry(self):
        call = record_external_call(
            user=self.user,
            provider=ExternalServiceCall.Provider.SCRAPINGBEE,
            operation=ExternalServiceCall.Operation.GOOGLE_SEARCH,
            status=ExternalServiceCall.Status.SUCCESS,
            request_body={'search': 'react developer'},
            response_body={'organic_results': []},
            http_status=200,
            duration_ms=120,
            scraping_job=self.job,
        )
        self.assertIsNotNone(call)
        self.assertEqual(ExternalServiceCall.objects.count(), 1)
        self.assertFalse(call.verbose_trace)

    def test_record_external_call_verbose_for_debug_user(self):
        debug_config = ScraperConfig.objects.create(
            user=self.debug_user,
            profile=ProfessionalProfile.objects.create(user=self.debug_user, title='Debug Dev'),
            name='Debug config',
            keywords='python',
            search_type=ScraperConfig.SearchType.WEB,
        )
        debug_job = ScrapingJob.objects.create(config=debug_config)
        call = record_external_call(
            scraping_job=debug_job,
            provider=ExternalServiceCall.Provider.SCRAPINGBEE,
            operation=ExternalServiceCall.Operation.GOOGLE_SEARCH,
            status=ExternalServiceCall.Status.SUCCESS,
            request_body={'html': '<html>debug</html>'},
            response_body={'html': '<html>debug</html>'},
        )
        self.assertTrue(call.verbose_trace)
        self.assertEqual(call.response_body['html'], '<html>debug</html>')

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_call_gemini_retries_on_timeout(self, mock_post):
        self._set_gemini_retry_settings(retry_max_on_timeout=2, retry_max_on_503=0)
        mock_post.side_effect = [
            requests.ReadTimeout('read timed out'),
            requests.ReadTimeout('read timed out'),
            MagicMock(
                status_code=200,
                raise_for_status=MagicMock(return_value=None),
                json=MagicMock(return_value={'candidates': []}),
            ),
        ]

        data = call_gemini_generate_content(
            user=self.user,
            operation=ExternalServiceCall.Operation.ENRICH_LEAD,
            payload={'contents': []},
        )

        self.assertEqual(data, {'candidates': []})
        self.assertEqual(mock_post.call_count, 3)
        self.assertEqual(ExternalServiceCall.objects.filter(status=ExternalServiceCall.Status.ERROR).count(), 2)
        self.assertEqual(ExternalServiceCall.objects.filter(status=ExternalServiceCall.Status.SUCCESS).count(), 1)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_call_gemini_retries_on_503(self, mock_post):
        self._set_gemini_retry_settings(retry_max_on_timeout=0, retry_max_on_503=2)
        unavailable = MagicMock(status_code=503, text='Service Unavailable')
        unavailable.raise_for_status.side_effect = requests.HTTPError(response=unavailable)
        success = MagicMock(status_code=200)
        success.raise_for_status.return_value = None
        success.json.return_value = {'candidates': [{'content': {}}]}
        mock_post.side_effect = [unavailable, unavailable, success]

        data = call_gemini_generate_content(
            user=self.user,
            operation=ExternalServiceCall.Operation.OPTIMIZE_QUERY,
            payload={'contents': []},
            scraping_job=self.job,
        )

        self.assertEqual(data, {'candidates': [{'content': {}}]})
        self.assertEqual(mock_post.call_count, 3)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_call_gemini_does_not_retry_other_http_errors(self, mock_post):
        self._set_gemini_retry_settings(retry_max_on_timeout=0, retry_max_on_503=1)
        bad_request = MagicMock(status_code=400, text='Bad Request')
        bad_request.raise_for_status.side_effect = requests.HTTPError(response=bad_request)
        mock_post.return_value = bad_request

        with self.assertRaises(requests.HTTPError):
            call_gemini_generate_content(
                user=self.user,
                operation=ExternalServiceCall.Operation.CHAT,
                payload={'contents': []},
            )

        self.assertEqual(mock_post.call_count, 1)


@override_settings(SCRAPER_API_KEY='test-scraper-key')
class ExternalCallLogApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='api-user', email='api@example.com', password='pass')
        self.profile = ProfessionalProfile.objects.create(user=self.user, title='Dev')
        self.config = ScraperConfig.objects.create(
            user=self.user,
            profile=self.profile,
            name='API config',
            keywords='django',
            search_type=ScraperConfig.SearchType.WEB,
        )
        self.job = ScrapingJob.objects.create(config=self.config)

    def test_external_call_log_api_persists_scrapingbee_call(self):
        url = reverse('external-call-log')
        response = self.client.post(
            url,
            data={
                'job_id': str(self.job.id),
                'provider': ExternalServiceCall.Provider.SCRAPINGBEE,
                'operation': ExternalServiceCall.Operation.GOOGLE_SEARCH,
                'status': ExternalServiceCall.Status.SUCCESS,
                'http_status': 200,
                'duration_ms': 88,
                'request_body': {'search': 'django developer'},
                'response_body': {'organic_results': [{'title': 'Lead'}]},
            },
            content_type='application/json',
            HTTP_X_API_KEY='test-scraper-key',
        )
        self.assertEqual(response.status_code, 201)
        call = ExternalServiceCall.objects.get()
        self.assertEqual(call.scraping_job_id, self.job.id)
        self.assertEqual(call.user_id, self.user.id)

    def test_external_call_log_api_requires_api_key(self):
        url = reverse('external-call-log')
        response = self.client.post(
            url,
            data={'job_id': str(self.job.id)},
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 403)


class ScrapingJobExternalCallsApiTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user(username='owner', email='owner@example.com', password='pass')
        self.staff = User.objects.create_user(
            username='staff',
            email='staff@example.com',
            password='pass',
            is_staff=True,
        )
        self.profile = ProfessionalProfile.objects.create(user=self.owner, title='Dev')
        self.config = ScraperConfig.objects.create(
            user=self.owner,
            profile=self.profile,
            name='Owner config',
            keywords='react',
            search_type=ScraperConfig.SearchType.WEB,
        )
        self.job = ScrapingJob.objects.create(config=self.config)
        record_external_call(
            scraping_job=self.job,
            provider=ExternalServiceCall.Provider.SCRAPINGBEE,
            operation=ExternalServiceCall.Operation.GOOGLE_SEARCH,
            status=ExternalServiceCall.Status.SUCCESS,
            request_body={'search': 'react'},
            response_body={'organic_results': []},
        )

    def test_staff_can_list_external_calls_for_job(self):
        self.client.force_login(self.staff)
        url = reverse('scraping-job-external-calls', kwargs={'job_id': self.job.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['provider'], ExternalServiceCall.Provider.SCRAPINGBEE)

    def test_non_staff_cannot_list_external_calls(self):
        self.client.force_login(self.owner)
        url = reverse('scraping-job-external-calls', kwargs={'job_id': self.job.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 403)

    def test_staff_job_detail_includes_search_config(self):
        self.client.force_login(self.staff)
        url = reverse('scraping-job-detail', kwargs={'job_id': self.job.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIsNotNone(response.data['search_config'])
        self.assertEqual(response.data['search_config']['keywords'], 'react')
        self.assertEqual(response.data['search_config']['name'], 'Owner config')

    def test_non_staff_job_detail_hides_search_config(self):
        self.client.force_login(self.owner)
        url = reverse('scraping-job-detail', kwargs={'job_id': self.job.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIsNone(response.data['search_config'])
