from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from apps.profiles.models import ProfessionalProfile, Skill

User = get_user_model()

class ProfileApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser", 
            email="test@example.com", 
            password="password123"
        )
        self.client.force_authenticate(user=self.user)
        self.list_url = reverse('profile_list_create')

    def test_create_profile_via_api(self):
        data = {
            "title": "Data Scientist",
            "description": "Analista con foco en ML aplicado a producto.",
            "skill_names": ["Python", "Pandas", "Scikit-Learn"]
        }
        response = self.client.post(self.list_url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ProfessionalProfile.objects.count(), 1)
        self.assertEqual(Skill.objects.count(), 3)
        self.assertEqual(response.data['title'], "Data Scientist")
        self.assertEqual(response.data['description'], "Analista con foco en ML aplicado a producto.")
        self.assertEqual(len(response.data['skills']), 3)

    def test_create_profile_requires_description(self):
        data = {
            "title": "Data Scientist",
            "skill_names": ["Python"],
        }
        response = self.client.post(self.list_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_list_profiles_via_api(self):
        # Create one manually first
        from apps.profiles.services import profile_create
        profile_create(user=self.user, title="Dev", skill_names=["C#"])
        
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], "Dev")

    def test_update_profile_via_api(self):
        from apps.profiles.services import profile_create
        profile = profile_create(user=self.user, title="Old Title", skill_names=["S1"])
        url = reverse('profile_detail', kwargs={'profile_id': profile.id})
        
        data = {
            "title": "New Title",
            "description": "Updated profile description.",
            "skill_names": ["S1", "S2"]
        }
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], "New Title")
        self.assertEqual(response.data['description'], "Updated profile description.")
        self.assertEqual(profile.skills.count(), 2)
        
    def test_delete_profile_via_api(self):
        from apps.profiles.services import profile_create
        profile = profile_create(user=self.user, title="To Delete", skill_names=[])
        url = reverse('profile_detail', kwargs={'profile_id': profile.id})
        
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(ProfessionalProfile.objects.count(), 0)
