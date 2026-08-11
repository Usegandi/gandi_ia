from django.test import TestCase
from django.contrib.auth import get_user_model
from apps.profiles.models import ProfessionalProfile, JobResult, JobResultNote
from apps.profiles.services import job_result_convert_to_opportunity, job_result_revert_from_opportunity, job_result_note_create

User = get_user_model()

class OpportunityServiceTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="testuser", email="test@test.com", password="password")
        self.profile = ProfessionalProfile.objects.create(user=self.user, title="Dev")
        self.job_result = JobResult.objects.create(
            profile=self.profile,
            title="Software Engineer",
            company="Google",
            location="Mountain View",
            description="Build cool things",
            match_score=95.0
        )

    def test_job_result_convert_to_opportunity(self):
        self.assertFalse(self.job_result.is_opportunity)
        
        updated_job = job_result_convert_to_opportunity(user=self.user, job_id=self.job_result.id)
        
        self.assertTrue(updated_job.is_opportunity)
        self.job_result.refresh_from_db()
        self.assertTrue(self.job_result.is_opportunity)

    def test_convert_api_marks_opportunity(self):
        from rest_framework.test import APIClient
        client = APIClient()
        client.force_authenticate(user=self.user)

        response = client.post(f'/api/profiles/job-results/{self.job_result.id}/convert/')

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['is_opportunity'])

    def test_job_result_revert_from_opportunity(self):
        job_result_convert_to_opportunity(user=self.user, job_id=self.job_result.id)

        updated_job = job_result_revert_from_opportunity(user=self.user, job_id=self.job_result.id)

        self.assertFalse(updated_job.is_opportunity)
        self.job_result.refresh_from_db()
        self.assertFalse(self.job_result.is_opportunity)

    def test_unconvert_api_removes_opportunity(self):
        from rest_framework.test import APIClient
        client = APIClient()
        client.force_authenticate(user=self.user)
        job_result_convert_to_opportunity(user=self.user, job_id=self.job_result.id)

        response = client.delete(f'/api/profiles/job-results/{self.job_result.id}/convert/')

        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data['is_opportunity'])

    def test_job_result_note_create(self):
        note = job_result_note_create(user=self.user, job_id=self.job_result.id, content="First test note.")
        self.assertEqual(note.content, "First test note.")
        self.assertEqual(note.job_result.id, self.job_result.id)

    def test_job_result_note_api(self):
        from rest_framework.test import APIClient
        client = APIClient()
        client.force_authenticate(user=self.user)
        
        # Test creation
        response = client.post(f'/api/profiles/job-results/{self.job_result.id}/notes/', {'content': 'Added from API'})
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['content'], 'Added from API')
        
        # Test retrieval
        response = client.get(f'/api/profiles/job-results/{self.job_result.id}/notes/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['content'], 'Added from API')
