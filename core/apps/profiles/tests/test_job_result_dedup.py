from django.test import TestCase
from django.contrib.auth import get_user_model

from apps.profiles.models import ProfessionalProfile, JobResult
from apps.profiles.services import (
    job_result_create,
    job_result_url_already_saved,
    normalize_source_url,
)

User = get_user_model()


class JobResultDedupTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="dedupuser", email="dedup@test.com", password="password")
        self.other_user = User.objects.create_user(username="otheruser", email="other@test.com", password="password")
        self.profile = ProfessionalProfile.objects.create(user=self.user, title="Dev")
        self.other_profile = ProfessionalProfile.objects.create(user=self.other_user, title="Dev")

    def test_normalize_source_url_strips_www_trailing_slash_and_utm(self):
        first = normalize_source_url("https://WWW.Example.com/jobs/1/?utm_source=google")
        second = normalize_source_url("http://example.com/jobs/1")
        self.assertEqual(first, second)

    def test_job_result_create_skips_duplicate_url_for_same_user(self):
        job_result_create(
            profile=self.profile,
            title="First",
            description="Desc",
            source_url="https://example.com/jobs/1",
            match_score=80.0,
        )

        duplicate = job_result_create(
            profile=self.profile,
            title="Duplicate",
            description="Desc",
            source_url="https://www.example.com/jobs/1/",
            match_score=90.0,
        )

        self.assertIsNone(duplicate)
        self.assertEqual(JobResult.objects.filter(profile__user=self.user).count(), 1)

    def test_different_users_can_save_same_url(self):
        job_result_create(
            profile=self.profile,
            title="User A",
            description="Desc",
            source_url="https://example.com/jobs/shared",
            match_score=80.0,
        )
        other_result = job_result_create(
            profile=self.other_profile,
            title="User B",
            description="Desc",
            source_url="https://example.com/jobs/shared",
            match_score=75.0,
        )

        self.assertIsNotNone(other_result)
        self.assertEqual(JobResult.objects.count(), 2)

    def test_job_result_url_already_saved_ignores_empty_url(self):
        self.assertFalse(job_result_url_already_saved(user=self.user, source_url=""))
        job_result_create(
            profile=self.profile,
            title="No URL",
            description="Desc",
            source_url="",
            match_score=70.0,
        )
        self.assertFalse(job_result_url_already_saved(user=self.user, source_url=""))
