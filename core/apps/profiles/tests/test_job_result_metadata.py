from django.test import TestCase, override_settings
from django.contrib.auth import get_user_model
from unittest.mock import patch, MagicMock

from apps.profiles.models import ProfessionalProfile, JobResult
from apps.profiles.services import job_result_create
from apps.scrapers.models import ScraperConfig, ScrapingJob
from apps.scrapers.services.ingestion_service import process_webhook_payload

User = get_user_model()


class JobResultMetadataTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="metauser", email="meta@test.com", password="password")
        self.profile = ProfessionalProfile.objects.create(user=self.user, title="Dev")
        self.config = ScraperConfig.objects.create(
            user=self.user,
            profile=self.profile,
            name="Test Config",
            keywords="python",
            search_type=ScraperConfig.SearchType.WEB,
        )
        self.job = ScrapingJob.objects.create(config=self.config, status=ScrapingJob.Status.RUNNING)

    def test_job_result_create_persists_metadata(self):
        metadata = {
            "ai_scores": {
                "rol_match_coefficient": 1.0,
                "keyword_intent_density": 0.9,
                "detected_industry_affinity": 0.8,
                "justification_summary": "Strong match",
            },
            "scoring": {
                "final_score": 73.5,
                "company_area_affinity": 0.5,
                "location_proximity": 0.5,
            },
        }

        result = job_result_create(
            profile=self.profile,
            title="Python Dev",
            description="Backend role",
            source_url="https://example.com/jobs/python",
            match_score=73.5,
            match_justification="Strong match",
            metadata=metadata,
        )

        self.assertEqual(result.metadata["ai_scores"]["keyword_intent_density"], 0.9)
        self.assertEqual(result.metadata["scoring"]["final_score"], 73.5)
        stored = JobResult.objects.get(pk=result.pk)
        self.assertEqual(stored.metadata, metadata)

    @override_settings(CELERY_TASK_ALWAYS_EAGER=True, CELERY_TASK_EAGER_PROPAGATES=True)
    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_ingestion_persists_ai_metadata_on_job_result(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [{
                "content": {
                    "parts": [{
                        "text": (
                            '{"rol_match_coefficient": 1.0, "keyword_intent_density": 0.90, '
                            '"detected_industry_affinity": 0.80, "justification_summary": "Great fit"}'
                        )
                    }]
                }
            }]
        }
        mock_post.return_value = mock_response

        self.config.match_level = 0
        self.config.min_match_score = 0
        self.config.save()

        payload = {
            "status": "RUNNING",
            "results": [{
                "title": "Python Backend",
                "url": "https://example.com/jobs/python-backend",
                "description": "Django freelance role",
            }],
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        job_result = JobResult.objects.get()
        self.assertEqual(job_result.metadata["ai_scores"]["keyword_intent_density"], 0.90)
        self.assertIn("scoring", job_result.metadata)
        self.assertEqual(job_result.metadata["scoring"]["final_score"], job_result.match_score)

    def test_job_result_serializer_exposes_metadata(self):
        from apps.profiles.serializers import JobResultSerializer

        job_result = job_result_create(
            profile=self.profile,
            title="React Dev",
            description="Frontend role",
            source_url="https://example.com/jobs/react",
            metadata={"ai_scores": {"keyword_intent_density": 0.85}},
        )

        data = JobResultSerializer(job_result).data
        self.assertEqual(data["metadata"]["ai_scores"]["keyword_intent_density"], 0.85)
