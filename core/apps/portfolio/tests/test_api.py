from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse
from django.contrib.auth import get_user_model
from apps.portfolio.models import PortfolioProject

User = get_user_model()

class PortfolioAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='apiuser', email='api@example.com', password='password')
        self.client.force_authenticate(user=self.user)
        self.project_data = {
            'title': 'API Project',
            'description': 'API description',
            'url': 'https://api.com'
        }
        self.list_create_url = reverse('portfolio-project-list')
        
    def test_create_project_api(self):
        response = self.client.post(self.list_create_url, self.project_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PortfolioProject.objects.count(), 1)
        self.assertEqual(response.data['title'], 'API Project')

    def test_create_project_api_invalid(self):
        invalid_data = {'title': 'ab', 'description': 'desc'} # title too short
        response = self.client.post(self.list_create_url, invalid_data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_list_projects_api(self):
        PortfolioProject.objects.create(user=self.user, title='Title', description='Desc')
        response = self.client.get(self.list_create_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_update_project_api(self):
        project = PortfolioProject.objects.create(user=self.user, title='Original', description='Desc')
        detail_url = reverse('portfolio-project-detail', args=[project.id])
        update_data = {'title': 'Updated API', 'description': 'Desc'}
        response = self.client.put(detail_url, update_data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        project.refresh_from_db()
        self.assertEqual(project.title, 'Updated API')

    def test_delete_project_api(self):
        project = PortfolioProject.objects.create(user=self.user, title='ToDelete', description='Desc')
        detail_url = reverse('portfolio-project-detail', args=[project.id])
        response = self.client.delete(detail_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(PortfolioProject.objects.count(), 0)
