import json

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.platform.defaults import DEFAULT_CHAT_OPENING_MESSAGE, DEFAULT_SITE_NAME
from apps.platform.models import PlatformConfig
from apps.platform.selectors import platform_config_public_dict
from apps.profiles.models import ProfessionalProfile
from apps.scrapers.services.search_session_service import create_search_session, reset_search_session

User = get_user_model()


class PlatformConfigApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="admin",
            email="admin@example.com",
            password="password123",
            is_staff=True,
        )
        self.regular = User.objects.create_user(
            username="user",
            email="user@example.com",
            password="password123",
        )
        self.public_url = reverse("platform_config_public")
        self.admin_url = reverse("platform_config_admin")

    def test_public_config_returns_defaults(self):
        response = self.client.get(self.public_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["site_name"], DEFAULT_SITE_NAME)
        self.assertIn("chat_opening_message", response.data)
        self.assertIn("scraper_defaults", response.data)
        self.assertIn("plan_credits", response.data)
        self.assertEqual(response.data["plan_credits"]["launchpad"], 75)
        self.assertIn("pagination", response.data)
        self.assertEqual(response.data["pagination"]["job_results_page_size"], 20)
        self.assertEqual(response.data["pagination"]["opportunities_page_size"], 20)
        self.assertEqual(response.data["pagination"]["scraping_job_results_page_size"], 10)

    def test_admin_get_includes_gemini_settings(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.admin_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["gemini_settings"]["retry_max_on_timeout"], 2)
        self.assertEqual(response.data["gemini_settings"]["retry_max_on_503"], 3)

    def test_admin_patch_updates_gemini_settings(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            self.admin_url,
            {
                "gemini_settings": {
                    "retry_max_on_timeout": 1,
                    "retry_max_on_503": 4,
                    "retry_delay_seconds": 3,
                }
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        config = PlatformConfig.load()
        self.assertEqual(config.gemini_settings["retry_max_on_503"], 4)

    def test_admin_patch_validates_gemini_settings(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            self.admin_url,
            {"gemini_settings": {"retry_max_on_timeout": 99}},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_admin_patch_updates_pagination(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            self.admin_url,
            {"pagination": {"job_results_page_size": 15, "opportunities_page_size": 10}},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        public = platform_config_public_dict()
        self.assertEqual(public["pagination"]["job_results_page_size"], 15)
        self.assertEqual(public["pagination"]["opportunities_page_size"], 10)

    def test_admin_get_requires_staff(self):
        self.client.force_authenticate(user=self.regular)
        response = self.client.get(self.admin_url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_patch_updates_config(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            self.admin_url,
            {"site_name": "ACME", "chat_opening_message": "Hola desde ACME"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        config = PlatformConfig.load()
        self.assertEqual(config.site_name, "ACME")
        public = platform_config_public_dict()
        self.assertEqual(public["site_name"], "ACME")

    def test_chat_opening_resolves_assistant_placeholder(self):
        config = PlatformConfig.load()
        config.assistant_name = "Bot"
        config.chat_opening_message = DEFAULT_CHAT_OPENING_MESSAGE
        config.save()
        public = platform_config_public_dict()
        self.assertIn("Bot", public["chat_opening_message"])

    def test_admin_patch_multipart_updates_scraper_defaults(self):
        self.client.force_authenticate(user=self.user)
        scraper_defaults = {
            "name": "Búsqueda custom",
            "search_type": "WEB",
            "language": "en",
            "match_level": 75,
            "min_match_score": 60,
            "limit": 40,
            "queries_to_search": 3,
            "default_profile_title": "Consultor",
        }
        response = self.client.patch(
            self.admin_url,
            {
                "site_name": DEFAULT_SITE_NAME,
                "scraper_defaults": json.dumps(scraper_defaults),
            },
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        config = PlatformConfig.load()
        self.assertEqual(config.scraper_defaults["name"], "Búsqueda custom")
        public = platform_config_public_dict()
        self.assertEqual(public["scraper_defaults"]["match_level"], 75)

    def test_admin_patch_validates_queries_to_search(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            self.admin_url,
            {"scraper_defaults": {"queries_to_search": 0}},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_scraper_defaults_apply_to_new_search_session(self):
        self.client.force_authenticate(user=self.user)
        scraper_defaults = {
            "name": "Defaults aplicados",
            "search_type": "WEB",
            "language": "en",
            "match_level": 72,
            "min_match_score": 61,
            "limit": 33,
            "default_profile_title": "Consultor",
        }
        response = self.client.patch(
            self.admin_url,
            {"scraper_defaults": scraper_defaults},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        ProfessionalProfile.objects.create(user=self.regular, title="Consultor")
        reset_search_session(user=self.regular)
        session = create_search_session(user=self.regular)
        config = session.config
        self.assertEqual(config.name, "Defaults aplicados")
        self.assertEqual(config.language, "en")
        self.assertEqual(config.match_level, 72)
        self.assertEqual(config.min_match_score, 61)
        self.assertEqual(config.limit, 33)

    def test_logo_url_returns_none_if_file_missing_from_storage(self):
        config = PlatformConfig.load()
        config.logo = "platform/nonexistent_logo.png"
        config.save()
        public = platform_config_public_dict()
        self.assertIsNone(public["logo_url"])

    def test_logo_url_returns_none_if_storage_exists_raises_exception(self):
        from unittest.mock import patch
        config = PlatformConfig.load()
        config.logo = "platform/logo_triggering_exception.png"
        config.save()
        with patch.object(config.logo.storage, 'exists', side_effect=Exception("Storage error")):
            public = platform_config_public_dict()
            self.assertIsNone(public["logo_url"])

    def test_public_config_falls_back_on_empty_text_fields(self):
        config = PlatformConfig.load()
        config.site_name = ""
        config.chat_opening_message = ""
        config.site_tagline = ""
        config.save()
        
        public = platform_config_public_dict()
        self.assertEqual(public["site_name"], DEFAULT_SITE_NAME)
        self.assertIn("Gandi", public["chat_opening_message"])
        self.assertIn("freelancers", public["site_tagline"])



