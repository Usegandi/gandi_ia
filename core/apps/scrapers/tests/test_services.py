from django.test import TestCase
from django.contrib.auth import get_user_model
from apps.profiles.models import ProfessionalProfile
from apps.scrapers.models import ScraperConfig
from apps.scrapers.services import scraper_config_create

User = get_user_model()

class ScraperServiceTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="testuser", password="password")
        self.profile = ProfessionalProfile.objects.create(
            user=self.user,
            title="Software Engineer"
        )

    def test_scraper_config_create(self):
        config = scraper_config_create(
            user=self.user,
            profile_id=self.profile.id,
            name="Test Scraper",
            keywords="python, django",
            location="Buenos Aires, Argentina",
            industries="Technology",
            company_area="Software Development",
            language="Spanish"
        )
        
        self.assertEqual(ScraperConfig.objects.count(), 1)
        self.assertEqual(config.name, "Test Scraper")
        self.assertEqual(config.user, self.user)
