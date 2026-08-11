from django.test import TestCase
from django.core.exceptions import ValidationError
from apps.profiles.models import ProfessionalProfile, Skill
from apps.profiles.services import profile_create, profile_update
from django.contrib.auth import get_user_model

User = get_user_model()

class ProfileServicesTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="test", email="test@example.com", password="password123")

    def test_profile_create_success(self):
        profile = profile_create(
            user=self.user,
            title="Marketing Expert",
            skill_names=["SEO", "SEM", "Copywriting"],
            description="Especialista en growth y performance.",
        )
        
        self.assertEqual(ProfessionalProfile.objects.count(), 1)
        self.assertEqual(Skill.objects.count(), 3)
        self.assertEqual(profile.title, "Marketing Expert")
        self.assertEqual(profile.description, "Especialista en growth y performance.")
        self.assertEqual(profile.skills.count(), 3)

    def test_profile_create_duplicate_failure(self):
        profile_create(user=self.user, title="Expert", skill_names=["A"])
        
        with self.assertRaises(ValidationError):
            profile_create(user=self.user, title="Expert", skill_names=["B"])

    def test_profile_update_skills(self):
        profile = profile_create(
            user=self.user,
            title="Dev",
            skill_names=["Python", "JS"]
        )
        
        # New list removes JS, keeps Python, adds React
        profile_update(profile=profile, skill_names=["Python", "React"])
        
        skill_names = list(profile.skills.values_list('name', flat=True))
        self.assertIn("Python", skill_names)
        self.assertIn("React", skill_names)
        self.assertNotIn("JS", skill_names)
        self.assertEqual(profile.skills.count(), 2)
