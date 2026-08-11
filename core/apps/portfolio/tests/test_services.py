from django.test import TestCase
from django.contrib.auth import get_user_model
from apps.portfolio.services import create_portfolio_project, update_portfolio_project, delete_portfolio_project
from apps.portfolio.selectors import get_user_portfolio_projects, get_portfolio_project
from apps.portfolio.models import PortfolioProject

User = get_user_model()

class PortfolioServicesTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', email='test@example.com', password='password123')
        self.project = create_portfolio_project(
            user=self.user,
            title='Test Project',
            description='A test description',
            url='https://example.com'
        )

    def test_create_portfolio_project(self):
        project = create_portfolio_project(
            user=self.user,
            title='Another Project',
            description='Desc',
        )
        self.assertEqual(project.title, 'Another Project')
        self.assertEqual(project.user, self.user)
        self.assertIsNone(project.url)

    def test_update_portfolio_project(self):
        updated = update_portfolio_project(
            project=self.project,
            title='Updated Title',
            url='https://updated.com'
        )
        self.assertEqual(updated.title, 'Updated Title')
        self.assertEqual(updated.url, 'https://updated.com')
        self.assertEqual(updated.description, 'A test description')

    def test_delete_portfolio_project(self):
        delete_portfolio_project(project=self.project)
        self.assertEqual(PortfolioProject.objects.count(), 0)

    def test_get_user_portfolio_projects(self):
        projects = get_user_portfolio_projects(user=self.user)
        self.assertEqual(projects.count(), 1)
        self.assertEqual(projects.first(), self.project)

    def test_get_portfolio_project(self):
        fetched = get_portfolio_project(user=self.user, project_id=self.project.id)
        self.assertEqual(fetched, self.project)
