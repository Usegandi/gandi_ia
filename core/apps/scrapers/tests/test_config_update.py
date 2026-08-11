from django.test import TestCase
from django.contrib.auth import get_user_model
from apps.profiles.models import ProfessionalProfile
from apps.scrapers.models import ScraperConfig
from apps.scrapers.services import scraper_config_update

User = get_user_model()

class ScraperConfigUpdateTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="testuser", email="test@test.com", password="password")
        self.profile = ProfessionalProfile.objects.create(user=self.user, title="Dev")
        self.config = ScraperConfig.objects.create(
            user=self.user,
            profile=self.profile,
            name="Old Search",
            keywords="python",
            search_type=ScraperConfig.SearchType.WEB
        )

    def test_scraper_config_update_creates_new_config(self):
        old_id = self.config.id

        from django.core.exceptions import ValidationError
        try:
            new_config = scraper_config_update(
                config=self.config,
                keywords="python, django"
            )
        except ValidationError as e:
            self.fail(f"VALIDATION ERROR DETECTED: {e.message_dict}")

        self.config.refresh_from_db()
        self.assertFalse(self.config.is_active)
        self.assertTrue(self.config.is_archived)
        self.assertEqual(self.config.id, old_id)

        self.assertNotEqual(new_config.id, old_id)
        self.assertTrue(new_config.is_active)
        self.assertEqual(new_config.keywords, "python, django")
        self.assertEqual(new_config.user, self.user)
        self.assertEqual(new_config.profile, self.profile)
        self.assertEqual(ScraperConfig.objects.count(), 2)

    def test_scraper_config_update_role_and_match_level(self):
        new_config = scraper_config_update(
            config=self.config,
            role="Python developer",
            match_level=85
        )
        self.assertEqual(new_config.role, "Python developer")
        self.assertEqual(new_config.match_level, 85)

        new_config_2 = scraper_config_update(
            config=new_config,
            keywords="django, fastapi"
        )
        self.assertEqual(new_config_2.role, "Python developer")
        self.assertEqual(new_config_2.match_level, 85)
        self.assertEqual(new_config_2.keywords, "django, fastapi")

        new_config_3 = scraper_config_update(
            config=new_config_2,
            role=""
        )
        self.assertEqual(new_config_3.role, "")
        self.assertEqual(new_config_3.match_level, 85)
