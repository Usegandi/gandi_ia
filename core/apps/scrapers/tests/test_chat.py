from django.test import TestCase
from unittest.mock import patch, MagicMock
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from apps.scrapers.services.chat import ScraperChatService, is_search_config_ready
from apps.scrapers.models.chat_models import ScraperChatSession, ScraperChatMessage
from apps.scrapers.models import ScraperConfig
from apps.profiles.models import ProfessionalProfile
from django.contrib.auth import get_user_model

User = get_user_model()

class ScraperChatTests(TestCase):
    """
    Test suite for Scraper Chat Gemini integration (services, views, and database persistence).
    """

    def setUp(self):
        self.user = User.objects.create_user(username='testchatuser', email='chat@test.com', password='password123')
        self.profile = ProfessionalProfile.objects.create(user=self.user, title='React Dev')
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)
        self.chat_url = reverse('scraper-chat')

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_scraper_chat_service_success_persists(self, mock_post):
        """
        Verify that ScraperChatService successfully processes structured response
        and persists the session and messages in the database.
        """
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [
                {
                    "content": {
                        "parts": [
                            {
                                "text": '{"assistant_response": "¡Hola! He extraído el rol como Programador Python.", "extracted_config": {"role": "Programador Python", "keywords": "python,django"}, "is_complete": true}'
                            }
                        ]
                    }
                }
            ]
        }
        mock_post.return_value = mock_response

        # Test service with a mocked API Key
        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-api-key'}):
            result = ScraperChatService.process_chat_message(
                user=self.user,
                user_message="Hola, busco un programador python con django",
                session_id=None
            )

        # Check returned payload
        self.assertEqual(result['reply'], "¡Hola! He extraído el rol como Programador Python.")
        self.assertEqual(result['extracted_config']['role'], "Programador Python")
        self.assertFalse(result['is_complete'])  # location still required
        self.assertIsNotNone(result['session_id'])
        self.assertIsNotNone(result['config_id'])
        self.assertEqual(len(result['messages']), 3)
        self.assertEqual(ScraperChatSession.objects.count(), 1)
        self.assertEqual(ScraperChatMessage.objects.count(), 3)  # opening + user + assistant
        self.assertEqual(ScraperConfig.objects.count(), 1)

        config = ScraperConfig.objects.first()
        self.assertEqual(config.role, "Programador Python")
        self.assertEqual(config.keywords, "python,django")
        self.assertTrue(config.is_draft)
        
        user_msg = ScraperChatMessage.objects.filter(sender=ScraperChatMessage.SenderType.USER).first()
        assistant_msg = (
            ScraperChatMessage.objects.filter(sender=ScraperChatMessage.SenderType.ASSISTANT)
            .order_by('-created_at')
            .first()
        )
        
        self.assertEqual(user_msg.content, "Hola, busco un programador python con django")
        self.assertEqual(assistant_msg.content, "¡Hola! He extraído el rol como Programador Python.")
        self.assertEqual(assistant_msg.extracted_config['role'], "Programador Python")

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_scraper_chat_service_reuses_session(self, mock_post):
        """
        Verify that passing a session_id appends messages to the existing session
        instead of creating a new one.
        """
        session = ScraperChatSession.objects.create(
            user=self.user,
            final_config={"role": "React Dev"},
        )
        config = ScraperConfig.objects.create(
            user=self.user,
            profile=self.profile,
            name="Draft",
            keywords="react",
            search_type=ScraperConfig.SearchType.WEB,
            role="React Dev",
            is_draft=True,
        )
        session.config = config
        session.save()
        ScraperChatMessage.objects.create(
            session=session,
            sender=ScraperChatMessage.SenderType.USER,
            content="Hola"
        )

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [
                {
                    "content": {
                        "parts": [
                            {
                                "text": '{"assistant_response": "Entendido. ¿En qué ubicación?", "extracted_config": {"location": "España"}, "is_complete": false}'
                            }
                        ]
                    }
                }
            ]
        }
        mock_post.return_value = mock_response

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-api-key'}):
            result = ScraperChatService.process_chat_message(
                user=self.user,
                user_message="En España",
                session_id=session.id
            )

        self.assertEqual(result['session_id'], session.id)
        self.assertEqual(ScraperChatSession.objects.count(), 1)
        self.assertEqual(ScraperChatMessage.objects.filter(session=session).count(), 3)  # 1 old, 2 new

        session.refresh_from_db()
        config.refresh_from_db()
        self.assertEqual(session.final_config['role'], "React Dev")
        self.assertEqual(session.final_config['location'], "España")
        self.assertEqual(config.location, "España")

    def test_scraper_chat_service_missing_api_key(self):
        """
        Verify that ScraperChatService returns a fallback response and persists it.
        """
        with patch.dict('os.environ', {}, clear=True):
            with patch('django.conf.settings.GEMINI_API_KEY', None, create=True):
                result = ScraperChatService.process_chat_message(
                    user=self.user,
                    user_message="Hola",
                    session_id=None
                )
        
        self.assertIn("API key de Gemini no está configurada", result['reply'])
        self.assertEqual(ScraperChatMessage.objects.count(), 3)  # opening + user + assistant

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_scraper_chat_api_success(self, mock_post):
        """
        Verify that ScraperChatApi returns 200 and passes session_id.
        """
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [
                {
                    "content": {
                        "parts": [
                            {
                                "text": '{"assistant_response": "Hola. ¿En qué ubicación?", "extracted_config": {"role": "Dev"}, "is_complete": false}'
                            }
                        ]
                    }
                }
            ]
        }
        mock_post.return_value = mock_response

        payload = {
            "message": "Hola, busco desarrolladores",
            "session_id": None
        }
        
        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-api-key'}):
            response = self.client.post(self.chat_url, payload, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsNotNone(response.data['session_id'])
        self.assertEqual(response.data['reply'], "Hola. ¿En qué ubicación?")

    def test_scraper_chat_api_bad_request(self):
        """
        Verify that ScraperChatApi returns 400 when message is missing.
        """
        payload = {}
        response = self.client.post(self.chat_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_scraper_chat_api_no_credits(self):
        """
        Verify that ScraperChatApi returns 400 when user has no credits.
        """
        self.user.credits = 0
        self.user.save(update_fields=['credits'])

        payload = {
            "message": "Hola, busco desarrolladores",
            "session_id": None
        }
        response = self.client.post(self.chat_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("No tienes créditos suficientes", response.data['error'])

    def test_is_search_config_ready_requires_location_and_keywords(self):
        # Missing location or industries or keywords
        self.assertFalse(is_search_config_ready({'role': 'Dev', 'keywords': 'react', 'target_entity_type': 'PEOPLE'}))
        
        # PEOPLE: role, location, industries, keywords (2+)
        self.assertTrue(
            is_search_config_ready({
                'target_entity_type': 'PEOPLE',
                'role': 'Dev',
                'keywords': 'react,typescript',
                'location': 'Remoto',
                'industries': 'Tech',
            })
        )

        # COMPANIES: location, industries, keywords (2+). role is not required.
        self.assertTrue(
            is_search_config_ready({
                'target_entity_type': 'COMPANIES',
                'keywords': 'react,typescript',
                'location': 'Remoto',
                'industries': 'Tech',
            })
        )

        # PROJECTS: location, industries, keywords (2+), profile_id. role is not required.
        self.assertTrue(
            is_search_config_ready({
                'target_entity_type': 'PROJECTS',
                'keywords': 'react,typescript',
                'location': 'Remoto',
                'industries': 'Tech',
                'profile_id': 1,
            })
        )
        self.assertFalse(
            is_search_config_ready({
                'target_entity_type': 'PROJECTS',
                'keywords': 'react,typescript',
                'location': 'Remoto',
                'industries': 'Tech',
            })
        )

        # JOBS: location, industries, keywords (2+), profile_id.
        self.assertTrue(
            is_search_config_ready({
                'target_entity_type': 'JOBS',
                'keywords': 'react,typescript',
                'location': 'Remoto',
                'industries': 'Tech',
                'profile_id': 1,
            })
        )

    @patch('apps.scrapers.services.external_call_service.requests.post')
    def test_scraper_chat_overrides_incomplete_when_missing_location(self, mock_post):
        """AI may mark complete too early; backend validates required fields."""
        session = ScraperChatSession.objects.create(user=self.user, final_config={})
        config = ScraperConfig.objects.create(
            user=self.user,
            profile=self.profile,
            name="Draft",
            keywords="react,typescript",
            search_type=ScraperConfig.SearchType.WEB,
            role="React Dev",
            is_draft=True,
        )
        session.config = config
        session.save()

        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "candidates": [{
                "content": {
                    "parts": [{
                        "text": (
                            '{"assistant_response": "Listo.", '
                            '"extracted_config": {"role": "React Dev", "keywords": "react,typescript"}, '
                            '"is_complete": true}'
                        )
                    }]
                }
            }]
        }
        mock_post.return_value = mock_response

        with patch.dict('os.environ', {'GEMINI_API_KEY': 'valid-api-key'}):
            result = ScraperChatService.process_chat_message(
                user=self.user,
                user_message="Confirmo",
                session_id=session.id,
            )

        self.assertFalse(result['is_complete'])

    def test_scraper_chat_prompt_instructs_user_to_press_execute(self):
        from apps.scrapers.services.ai_service import load_prompt

        rendered = load_prompt(
            "scraper_chat",
            profile_context="",
            current_config="{}",
            chat_history="",
            user_message="inicia la busqueda",
        )

        self.assertIn("Ejecutar", rendered)
        self.assertIn("abajo a la derecha", rendered.lower())
        self.assertIn("no puedes iniciar", rendered.lower())
        self.assertIn("Estoy iniciando", rendered)

