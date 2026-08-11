from django.test import TestCase, override_settings
from django.contrib.auth import get_user_model
from django.utils import timezone
from unittest.mock import patch, MagicMock

from apps.scrapers.models import ScraperConfig, ScrapingJob, ScrapingResult, ScrapingLog
from apps.profiles.models import ProfessionalProfile, JobResult
from apps.scrapers.services.ingestion_service import (
    normalize_contact_metadata,
    process_webhook_payload,
    score_and_ingest_results,
    scraping_result_from_raw,
)

User = get_user_model()

@override_settings(CELERY_TASK_ALWAYS_EAGER=True, CELERY_TASK_EAGER_PROPAGATES=True)
class IngestionServiceTests(TestCase):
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
            search_type=ScraperConfig.SearchType.WEB
        )
        self.job = ScrapingJob.objects.create(
            config=self.config,
            status=ScrapingJob.Status.RUNNING,
            started_at=timezone.now()
        )

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_process_webhook_payload_running_results(self, mock_post):
        # Mock Gemini API response
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [
                {
                    "content": {
                        "parts": [
                            {
                                "text": '{"rol_match_coefficient": 1.0, "keyword_intent_density": 0.90, "detected_industry_affinity": 0.80, "justification_summary": "Excelente coincidencia semántica"}'
                            }
                        ]
                    }
                }
            ]
        }
        mock_post.return_value = mock_response

        # Set up config search filters for the lead to match
        self.config.role = "Python Dev"
        self.config.keywords = "python, django"
        self.config.company_area = "Tech"
        self.config.location = "CABA"
        self.config.match_level = 90
        self.config.save()

        # Let's send a batch of 2 results to verify decile/percentile cutoffs
        payload = {
            "status": "RUNNING",
            "logs": [{"level": "INFO", "message": "Test log message"}],
            "results": [
                {
                    "name": "Pizzeria Banchero",
                    "description": "Tech company hiring Python developers",
                    "address": "Av Corrientes in CABA",
                    "rating": 4.5
                },
                {
                    "name": "Bar El Federal",
                    "description": "Unrelated non-tech bar",
                    "address": "San Telmo",
                    "rating": 4.0
                }
            ]
        }

        # Force key in environment so mock requests are actually run
        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)
        
        self.job.refresh_from_db()

        self.assertEqual(self.job.status, ScrapingJob.Status.COMPLETED)
        self.assertEqual(ScrapingLog.objects.count(), 3)
        self.assertEqual(ScrapingResult.objects.count(), 2)

        # Confirm decile/percentile filtering was performed
        # Since we have two leads, only the one matching the tech/CABA filters should score highest and cross the 90th percentile threshold.
        # Let's verify only 1 JobResult (Opportunity) got created (which passed the match_level percentile criteria)
        self.assertEqual(JobResult.objects.count(), 1)
        job_result = JobResult.objects.first()
        self.assertEqual(job_result.title, "Pizzeria Banchero")
        self.assertEqual(job_result.profile, self.profile)
        # Expected Math Score calculation:
        # (40 * 0.90 [K] + 25 * 0.80 [I] + 20 * 0.5 [A] + 15 * 0.5 [U]) * 1.0 = (36 + 20 + 10 + 7.5) = 73.5
        self.assertAlmostEqual(job_result.match_score, 73.5, places=1)
        self.assertEqual(job_result.match_justification, "Excelente coincidencia semántica")
        self.assertEqual(job_result.location, "Av Corrientes in CABA")
        self.config.refresh_from_db()
        self.assertIsNotNone(self.config.last_run_at)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_location_proximity_inferred_from_snippet_when_field_empty(self, mock_post):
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

        self.config.role = "React Dev"
        self.config.keywords = "react"
        self.config.company_area = ""
        self.config.location = "España"
        self.config.match_level = 0
        self.config.save()

        payload = {
            "status": "RUNNING",
            "results": [{
                "title": "Frontend React",
                "description": "Remote role for developers based in españa.",
            }],
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        job_result = JobResult.objects.get()
        self.assertEqual(job_result.location, "España")
        # (40*0.9 + 25*0.8 + 15*0.5) * 1.0 = 63.5
        self.assertAlmostEqual(job_result.match_score, 63.5, places=1)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_single_weak_lead_rejected_by_min_match_score(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [{
                "content": {
                    "parts": [{
                        "text": (
                            '{"rol_match_coefficient": 1.0, "keyword_intent_density": 0.50, '
                            '"detected_industry_affinity": 0.50, "justification_summary": "Weak"}'
                        )
                    }]
                }
            }]
        }
        mock_post.return_value = mock_response

        self.config.match_level = 0
        self.config.min_match_score = 55
        self.config.save()

        payload = {
            "status": "RUNNING",
            "results": [{"title": "Weak Lead", "description": "Unrelated content"}],
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        self.assertEqual(JobResult.objects.count(), 0)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_single_strong_lead_passes_min_match_score(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [{
                "content": {
                    "parts": [{
                        "text": (
                            '{"rol_match_coefficient": 1.0, "keyword_intent_density": 0.90, '
                            '"detected_industry_affinity": 0.80, "justification_summary": "Strong"}'
                        )
                    }]
                }
            }]
        }
        mock_post.return_value = mock_response

        self.config.match_level = 0
        self.config.min_match_score = 55
        self.config.save()

        payload = {
            "status": "RUNNING",
            "results": [{"title": "Strong Lead", "description": "Great python role"}],
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        self.assertEqual(JobResult.objects.count(), 1)
        self.assertGreaterEqual(JobResult.objects.first().match_score, 55)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_ingestion_skips_duplicate_url_without_charging_credits(self, mock_post):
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

        self.config.match_level = 0
        self.config.min_match_score = 0
        self.config.save()
        self.user.credits = 10
        self.user.save()

        JobResult.objects.create(
            profile=self.profile,
            title="Existing Lead",
            description="Already saved",
            source_url="https://example.com/jobs/react-1",
            match_score=80.0,
        )

        payload = {
            "status": "RUNNING",
            "results": [{
                "title": "React Lead Duplicate",
                "description": "Same posting",
                "url": "https://www.example.com/jobs/react-1/?utm_source=google",
            }],
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        self.user.refresh_from_db()
        self.assertEqual(JobResult.objects.filter(profile__user=self.user).count(), 1)
        self.assertEqual(self.user.credits, 10)
        self.assertEqual(mock_post.call_count, 0)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_ingestion_deduplicates_urls_within_same_batch(self, mock_post):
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

        self.config.match_level = 0
        self.config.min_match_score = 0
        self.config.save()
        self.user.credits = 10
        self.user.save()

        payload = {
            "status": "RUNNING",
            "results": [
                {
                    "title": "React Lead",
                    "description": "First copy",
                    "url": "https://example.com/jobs/react-1",
                },
                {
                    "title": "React Lead Copy",
                    "description": "Second copy",
                    "url": "https://www.example.com/jobs/react-1/",
                },
            ],
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        self.user.refresh_from_db()
        self.assertEqual(JobResult.objects.count(), 1)
        self.assertEqual(self.user.credits, 9)
        self.assertEqual(mock_post.call_count, 1)

    def test_scraping_result_from_raw_maps_web_fields(self):
        result = scraping_result_from_raw(
            job=self.job,
            raw={
                "title": "React Developer",
                "name": "React Developer",
                "company": "Acme",
                "url": "https://example.com/jobs/react-1",
                "description": "Remote React role in Spain.",
                "snippet": "Remote React role in Spain.",
                "location": "España",
            },
        )

        self.assertEqual(result.title, "React Developer")
        self.assertEqual(result.company, "Acme")
        self.assertEqual(result.source_url, "https://example.com/jobs/react-1")
        self.assertEqual(result.description, "Remote React role in Spain.")
        self.assertEqual(result.snippet, "Remote React role in Spain.")
        self.assertEqual(result.location, "España")
        self.assertEqual(result.website, "https://example.com/jobs/react-1")

    def test_scraping_result_from_raw_normalizes_empty_metadata(self):
        result = scraping_result_from_raw(
            job=self.job,
            raw={
                "title": "Example",
                "url": "https://example.com",
            },
        )

        self.assertEqual(result.metadata["emails"], [])
        self.assertEqual(result.metadata["phones"], [])
        self.assertEqual(result.metadata["linkedin"], "")

    def test_normalize_contact_metadata_preserves_extra_keys(self):
        metadata = normalize_contact_metadata({
            "emails": ["a@b.com"],
            "ai_scores": {"rol_match_coefficient": 1.0},
        })

        self.assertEqual(metadata["emails"], ["a@b.com"])
        self.assertEqual(metadata["linkedin"], "")
        self.assertEqual(metadata["ai_scores"]["rol_match_coefficient"], 1.0)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_process_webhook_persists_web_fields_on_scraping_result(self, mock_post):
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

        self.config.match_level = 0
        self.config.min_match_score = 0
        self.config.save()

        payload = {
            "status": "RUNNING",
            "results": [{
                "title": "React Developer",
                "name": "React Developer",
                "company": "Acme",
                "url": "https://example.com/jobs/react-1",
                "description": "Remote React role in Spain.",
                "snippet": "Remote React role in Spain.",
                "location": "España",
            }],
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        stored = ScrapingResult.objects.get(job=self.job)
        self.assertEqual(stored.title, "React Developer")
        self.assertEqual(stored.company, "Acme")
        self.assertEqual(stored.source_url, "https://example.com/jobs/react-1")
        self.assertEqual(stored.description, "Remote React role in Spain.")
        self.assertEqual(stored.location, "España")

    def test_process_webhook_payload_completed(self):
        payload = {
            "status": "COMPLETED",
            "logs": [{"level": "INFO", "message": "Done"}],
            "results": []
        }

        process_webhook_payload(job=self.job, payload=payload)
        self.job.refresh_from_db()

        self.assertEqual(self.job.status, ScrapingJob.Status.COMPLETED)
        self.assertIsNotNone(self.job.completed_at)
        self.config.refresh_from_db()
        self.assertIsNotNone(self.config.last_run_at)

    def test_process_webhook_payload_failed(self):
        payload = {
            "status": "FAILED",
            "error_message": "Browser crashed"
        }

        process_webhook_payload(job=self.job, payload=payload)
        self.job.refresh_from_db()

        self.assertEqual(self.job.status, ScrapingJob.Status.FAILED)
        self.assertEqual(self.job.error_message, "Browser crashed")
        self.assertIsNotNone(self.job.completed_at)
        self.config.refresh_from_db()
        self.assertIsNone(self.config.last_run_at)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_process_webhook_payload_sufficient_credits(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [{"content": {"parts": [{"text": '{"rol_match_coefficient": 1.0, "keyword_intent_density": 0.8, "detected_industry_affinity": 0.8, "justification_summary": "Ok"}'}]}}]
        }
        mock_post.return_value = mock_response

        # Set user credits to 10
        self.user.credits = 10
        self.user.save()

        # Set match_level to 0 so both leads are qualified and saved
        self.config.match_level = 0
        self.config.min_match_score = 0
        self.config.save()

        payload = {
            "status": "RUNNING",
            "results": [
                {"name": "Lead 1", "description": "Desc 1"},
                {"name": "Lead 2", "description": "Desc 2"}
            ],
            "requests_count": 5
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        self.user.refresh_from_db()
        self.job.refresh_from_db()
        
        # 10 - 2 qualified leads = 8
        self.assertEqual(self.user.credits, 8) 
        # Verify metrics fields are updated
        self.assertEqual(self.job.requests_needed, 5)
        self.assertEqual(self.job.ai_calls_made, 1)
        self.assertEqual(self.job.credits_spent, 2)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_process_webhook_payload_insufficient_credits_fallback(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [{"content": {"parts": [{"text": '{"rol_match_coefficient": 1.0, "keyword_intent_density": 0.8, "detected_industry_affinity": 0.8, "justification_summary": "Ok"}'}]}}]
        }
        mock_post.return_value = mock_response

        # Set user credits to 1 (will run out on second lead)
        self.user.credits = 1
        self.user.save()

        payload = {
            "status": "RUNNING",
            "results": [
                {"name": "Lead 1", "description": "Desc 1"},
                {"name": "Lead 2", "description": "Desc 2"}
            ]
        }

        # Make sure match_level is low so they both are qualified
        self.config.match_level = 0
        self.config.min_match_score = 0
        self.config.save()

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        self.user.refresh_from_db()
        self.job.refresh_from_db()
        
        self.assertEqual(self.user.credits, 0) # 1 - 1 = 0.
        self.assertEqual(self.job.ai_calls_made, 1) # AI was called once in batch
        self.assertEqual(self.job.credits_spent, 1)
        
        # Second qualified lead is skipped without stopping the batch
        self.assertEqual(JobResult.objects.count(), 1)
        self.assertTrue(JobResult.objects.filter(title="Lead 1").exists())
        self.assertFalse(JobResult.objects.filter(title="Lead 2").exists())
        self.assertTrue(
            ScrapingLog.objects.filter(
                message__contains="Créditos insuficientes: se omitieron 1"
            ).exists()
        )

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_zero_credits_skips_ai_scoring(self, mock_post):
        self.user.credits = 0
        self.user.save()

        payload = {
            "status": "RUNNING",
            "results": [{"name": "Lead 1", "description": "Desc 1"}],
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        self.user.refresh_from_db()
        self.job.refresh_from_db()

        self.assertEqual(mock_post.call_count, 0)
        self.assertEqual(self.job.ai_calls_made, 0)
        self.assertEqual(JobResult.objects.count(), 0)
        self.assertTrue(
            ScrapingLog.objects.filter(message__contains="Sin créditos disponibles").exists()
        )
        self.assertEqual(self.job.status, ScrapingJob.Status.FAILED)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_partial_credits_save_highest_scoring_leads_first(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [{
                "content": {
                    "parts": [{
                        "text": (
                            '['
                            '{"lead_idx": "0", "rol_match_coefficient": 1.0, "keyword_intent_density": 0.70, "detected_industry_affinity": 0.80, "justification_summary": "OkLow"},'
                            '{"lead_idx": "1", "rol_match_coefficient": 1.0, "keyword_intent_density": 0.95, "detected_industry_affinity": 0.80, "justification_summary": "OkHigh"},'
                            '{"lead_idx": "2", "rol_match_coefficient": 1.0, "keyword_intent_density": 0.80, "detected_industry_affinity": 0.80, "justification_summary": "OkMid"}'
                            ']'
                        )
                    }]
                }
            }]
        }
        mock_post.return_value = mock_response

        self.user.credits = 2
        self.user.save()
        self.config.match_level = 0
        self.config.min_match_score = 0
        self.config.save()

        payload = {
            "status": "RUNNING",
            "results": [
                {"name": "Lead Low", "description": "Desc", "url": "https://example.com/low"},
                {"name": "Lead High", "description": "Desc", "url": "https://example.com/high"},
                {"name": "Lead Mid", "description": "Desc", "url": "https://example.com/mid"},
            ],
        }

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            process_webhook_payload(job=self.job, payload=payload)

        self.user.refresh_from_db()
        saved_titles = set(JobResult.objects.values_list('title', flat=True))

        self.assertEqual(self.user.credits, 0)
        self.assertEqual(len(saved_titles), 2)
        self.assertIn("Lead High", saved_titles)
        self.assertIn("Lead Mid", saved_titles)
        self.assertNotIn("Lead Low", saved_titles)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_ai_calls_made_batches_single_db_update(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [{
                "content": {
                    "parts": [{
                        "text": (
                            '{"rol_match_coefficient": 1.0, "keyword_intent_density": 0.80, '
                            '"detected_industry_affinity": 0.80, "justification_summary": "Ok"}'
                        )
                    }]
                }
            }]
        }
        mock_post.return_value = mock_response

        self.config.match_level = 0
        self.config.min_match_score = 0
        self.config.save()
        self.job.ai_calls_made = 0
        self.job.save(update_fields=['ai_calls_made'])

        results = [
            {"name": "Lead 1", "description": "Desc 1", "url": "https://example.com/1"},
            {"name": "Lead 2", "description": "Desc 2", "url": "https://example.com/2"},
            {"name": "Lead 3", "description": "Desc 3", "url": "https://example.com/3"},
        ]

        ai_calls_saves = []
        original_save = ScrapingJob.save

        def track_save(instance, *args, **kwargs):
            if kwargs.get('update_fields') == ['ai_calls_made']:
                ai_calls_saves.append(kwargs)
            return original_save(instance, *args, **kwargs)

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-mock-key'}):
            with patch.object(ScrapingJob, 'save', track_save):
                score_and_ingest_results(job=self.job, results=results)

        self.job.refresh_from_db()
        self.assertEqual(len(ai_calls_saves), 1)
        self.assertEqual(self.job.ai_calls_made, 1)
        self.assertEqual(mock_post.call_count, 1)

