from django.test import TestCase
from unittest.mock import patch, MagicMock
from apps.profiles.models import ProfessionalProfile, Skill
from apps.scrapers.models import ScraperConfig, ScrapingJob, ExternalServiceCall
from apps.scrapers.services.ai_service import (
    load_prompt,
    enrich_lead_semantics,
    build_lead_enrichment_text,
    build_fallback_search_query,
    is_valid_optimized_query,
    normalize_optimized_query,
    parse_optimized_queries,
    resolve_optimized_search_query,
)
from django.contrib.auth import get_user_model

User = get_user_model()

class AIServiceTests(TestCase):
    """
    Test suite for checking external prompt loading and Gemini API integration.
    """

    def setUp(self):
        self.user = User.objects.create_user(username='testaiuser', email='ai@test.com', password='password123')
        self.profile = ProfessionalProfile.objects.create(user=self.user, title='Software Developer')
        Skill.objects.create(profile=self.profile, name='Django')
        Skill.objects.create(profile=self.profile, name='PostgreSQL')
        self.config = ScraperConfig.objects.create(
            user=self.user,
            profile=self.profile,
            name='Test Scraper Config',
            keywords='python, django, backend',
            role='Python Developer',
            industries='Tech, Fintech',
            match_level=90
        )

    def test_load_prompt_successful(self):
        """Verify that load_prompt can load and parse external templates."""
        rendered = load_prompt(
            'ai_enrichment',
            freelancer_role='AI Engineer',
            keywords='nlp, pytorch',
            location='Remote',
            industries='Technology',
            company_area='SaaS',
            profile_skills='AI Engineer — Skills: PyTorch, NLP',
            lead_title='Senior NLP Engineer',
            lead_company='Acme Corp',
            lead_location='Remote',
            lead_source_url='https://example.com/job/1',
            lead_description='Looking for an NLP Python developer',
            opportunity_text='Título: Senior NLP Engineer\nDescripción / snippet:\nLooking for an NLP Python developer',
        )
        self.assertIn('AI Engineer', rendered)
        self.assertIn('nlp, pytorch', rendered)
        self.assertIn('Senior NLP Engineer', rendered)
        self.assertIn('https://example.com/job/1', rendered)
        self.assertIn('Skills: PyTorch, NLP', rendered)

    def test_build_profile_skills_context_from_config(self):
        from apps.scrapers.services.ai_service import build_profile_skills_context

        text = build_profile_skills_context(config=self.config)
        self.assertIn('Software Developer', text)
        self.assertIn('Django', text)
        self.assertIn('PostgreSQL', text)

    def test_build_lead_enrichment_text_includes_all_fields(self):
        """Structured lead text must carry title, company, location, url and description."""
        text = build_lead_enrichment_text(
            title='Python Developer',
            company='Startup XYZ',
            location='Buenos Aires',
            description='Hiring freelance backend dev',
            source_url='https://linkedin.com/posts/123',
        )
        self.assertIn('Python Developer', text)
        self.assertIn('Startup XYZ', text)
        self.assertIn('Buenos Aires', text)
        self.assertIn('https://linkedin.com/posts/123', text)
        self.assertIn('Hiring freelance backend dev', text)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_enrich_lead_semantics_success(self, mock_post):
        """
        Verify that enrich_lead_semantics processes structured responses successfully.
        """
        # Mocking standard Gemini API response JSON structure
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [
                {
                    "content": {
                        "parts": [
                            {
                                "text": '{"rol_match_coefficient": 1.0, "keyword_intent_density": 0.95, "detected_industry_affinity": 0.85, "justification_summary": "Excelente coincidencia con Python Developer"}'
                            }
                        ]
                    }
                }
            ]
        }
        mock_post.return_value = mock_response

        # Patch environment variable so it does not fallback to default heuristics
        with patch.dict('os.environ', {'GEMINI_API_KEY': 'mocked-valid-gemini-api-key'}):
            result = enrich_lead_semantics(
                config=self.config,
                title='Desarrollador Python Backend',
                company='Fintech Co',
                location='Remoto',
                description='Buscamos Desarrollador Python Backend con Django',
                source_url='https://example.com/post/99',
            )

        sent_prompt = mock_post.call_args.kwargs['json']['contents'][0]['parts'][0]['text']
        self.assertIn('Desarrollador Python Backend', sent_prompt)
        self.assertIn('https://example.com/post/99', sent_prompt)
        self.assertIn('Fintech Co', sent_prompt)
        self.assertIn('Django', sent_prompt)

        self.assertEqual(result['rol_match_coefficient'], 1.0)
        self.assertEqual(result['keyword_intent_density'], 0.95)
        self.assertEqual(result['detected_industry_affinity'], 0.85)
        self.assertEqual(result['justification_summary'], "Excelente coincidencia con Python Developer")

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_enrich_lead_semantics_persists_external_call_for_job(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [
                {
                    "content": {
                        "parts": [
                            {
                                "text": '{"rol_match_coefficient": 1.0, "keyword_intent_density": 0.9, "detected_industry_affinity": 0.8, "justification_summary": "Match"}'
                            }
                        ]
                    }
                }
            ]
        }
        mock_post.return_value = mock_response
        job = ScrapingJob.objects.create(config=self.config)

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'mocked-valid-gemini-api-key'}):
            enrich_lead_semantics(
                config=self.config,
                title='Lead title',
                company='Acme',
                location='Remote',
                description='Lead description',
                source_url='https://example.com/lead',
                scraping_job=job,
            )

        call = ExternalServiceCall.objects.get(scraping_job=job)
        self.assertEqual(call.provider, ExternalServiceCall.Provider.GEMINI)
        self.assertEqual(call.operation, ExternalServiceCall.Operation.ENRICH_LEAD)
        self.assertEqual(call.status, ExternalServiceCall.Status.SUCCESS)

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_optimize_search_queries_success(self, mock_post):
        """
        Verify that optimize_search_queries calls Gemini and returns optimized keywords.
        """
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [
                {
                    "content": {
                        "parts": [
                            {
                                "text": '("hiring" OR "busco") "Python Developer" "España"'
                            }
                        ]
                    }
                }
            ]
        }
        mock_post.return_value = mock_response

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'mocked-valid-gemini-api-key'}):
            from apps.scrapers.services.ai_service import optimize_search_queries
            result = optimize_search_queries(config=self.config)

        sent_prompt = mock_post.call_args.kwargs['json']['contents'][0]['parts'][0]['text']
        self.assertIn('Django', sent_prompt)
        self.assertEqual(result, ['("hiring" OR "busco") "Python Developer" "España"'])

    def test_normalize_optimized_query_strips_markdown_fence(self):
        raw = '```\n("hiring" OR "busco") "Python Developer"\n```'
        self.assertEqual(
            normalize_optimized_query(raw),
            '("hiring" OR "busco") "Python Developer"',
        )

    def test_is_valid_optimized_query_rejects_preamble(self):
        self.assertFalse(is_valid_optimized_query(
            "Here is the optimized query for your search",
            config=self.config,
        ))

    def test_resolve_optimized_search_query_falls_back_on_invalid_output(self):
        result = resolve_optimized_search_query(
            raw="Sure, here is a query for you to use in Google",
            config=self.config,
        )
        self.assertEqual(
            result,
            build_fallback_search_query(config=self.config),
        )

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_optimize_search_queries_falls_back_on_invalid_gemini_output(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [{
                "content": {
                    "parts": [{
                        "text": "Sure, here is the optimized Google dork for your needs."
                    }]
                }
            }]
        }
        mock_post.return_value = mock_response

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'mocked-valid-gemini-api-key'}):
            from apps.scrapers.services.ai_service import optimize_search_queries
            result = optimize_search_queries(config=self.config)

        self.assertEqual(result, [build_fallback_search_query(config=self.config)])

    def test_parse_optimized_queries_splits_numbered_lines(self):
        raw = (
            '1. ("hiring" OR "busco") "Python Developer" remote\n'
            '2. site:linkedin.com/posts/ "Django Developer" freelance\n'
            '3. ("empleo" OR "vacante") "Python" "España"'
        )
        queries = parse_optimized_queries(raw=raw, config=self.config, count=3)
        self.assertEqual(len(queries), 3)
        self.assertIn("Python Developer", queries[0])
        self.assertIn("Django Developer", queries[1])

    def test_build_fallback_search_query_combines_role_keywords_location(self):
        self.config.location = "España"
        self.config.save(update_fields=['location'])
        fallback = build_fallback_search_query(config=self.config)
        self.assertIn("Python Developer", fallback)
        self.assertIn("python", fallback)
        self.assertIn("España", fallback)

