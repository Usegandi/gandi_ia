from django.test import SimpleTestCase
from django.contrib import admin
from apps.common.models import MockModel
from apps.gandiusers.models import User
from apps.portfolio.models import PortfolioProject
from apps.notifications.models import Notification
from apps.profiles.models import ProfessionalProfile, Skill, OpportunityTag, JobResult as ProfileJobResult, JobResultNote
from apps.scrapers.models import ScraperConfig, ScrapingJob, ScrapingResult, ScrapingLog

class AdminRegistrationTest(SimpleTestCase):
    def test_models_registered(self):
        models_to_check = [
            User,
            PortfolioProject,
            MockModel,
            Notification,
            ProfessionalProfile,
            Skill,
            OpportunityTag,
            ProfileJobResult,
            JobResultNote,
            ScraperConfig,
            ScrapingJob,
            ScrapingResult,
            ScrapingLog,
        ]
        
        for model in models_to_check:
            with self.subTest(model=model):
                self.assertTrue(
                    admin.site.is_registered(model),
                    f"Model {model.__name__} is not registered in admin"
                )
