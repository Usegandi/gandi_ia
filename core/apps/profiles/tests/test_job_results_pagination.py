from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.platform.models import PlatformConfig
from apps.platform.selectors import platform_config_invalidate
from apps.profiles.models import JobResult, ProfessionalProfile

User = get_user_model()


class JobResultsPaginationTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="pager",
            email="pager@example.com",
            password="password123",
        )
        self.client.force_authenticate(user=self.user)
        self.url = reverse("job_results_list")
        self.profile = ProfessionalProfile.objects.create(user=self.user, title="Dev")

        config = PlatformConfig.load()
        config.pagination = {"job_results_page_size": 2}
        config.save()
        platform_config_invalidate()

        for i in range(5):
            JobResult.objects.create(
                profile=self.profile,
                title=f"Job {i}",
                company="Co",
                description="Desc",
                source_url="https://example.com",
                match_score=90 - i,
                is_opportunity=False,
            )

        JobResult.objects.create(
            profile=self.profile,
            title="Opp",
            company="Co",
            description="Desc",
            source_url="https://example.com",
            match_score=50,
            is_opportunity=True,
        )

    def test_paginated_response_shape(self):
        response = self.client.get(self.url, {"is_opportunity": "false"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 5)
        self.assertEqual(len(response.data["results"]), 2)
        self.assertEqual(response.data["page_size"], 2)
        self.assertIsNotNone(response.data["next"])

    def test_is_opportunity_filter(self):
        response = self.client.get(self.url, {"is_opportunity": "true"})
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["title"], "Opp")

    def test_page_parameter(self):
        response = self.client.get(self.url, {"is_opportunity": "false", "page": 3})
        self.assertEqual(len(response.data["results"]), 1)

    def test_search_filter(self):
        target = JobResult.objects.filter(profile=self.profile, is_opportunity=False).first()
        target.title = "Unique Acme Role"
        target.save()

        response = self.client.get(self.url, {"is_opportunity": "false", "q": "Acme"})
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["title"], "Unique Acme Role")

    def test_min_match_filter(self):
        response = self.client.get(self.url, {"is_opportunity": "false", "min_match": 88})
        self.assertEqual(response.data["count"], 3)

    def test_has_contact_filter(self):
        job = JobResult.objects.filter(profile=self.profile, is_opportunity=False).first()
        job.contact_email = "lead@example.com"
        job.save()

        response = self.client.get(self.url, {"is_opportunity": "false", "has_contact": "true"})
        self.assertGreaterEqual(response.data["count"], 1)
        self.assertTrue(
            any(r["contact_email"] or r["contact_phone"] or r["contact_website"] for r in response.data["results"])
        )

    def test_contact_fields_filter_requires_all_selected(self):
        jobs = list(JobResult.objects.filter(profile=self.profile, is_opportunity=False).order_by("id")[:3])
        jobs[0].contact_email = "a@example.com"
        jobs[0].contact_phone = ""
        jobs[0].contact_website = ""
        jobs[0].save()
        jobs[1].contact_email = "b@example.com"
        jobs[1].contact_phone = "+54911"
        jobs[1].contact_website = ""
        jobs[1].save()
        jobs[2].contact_email = ""
        jobs[2].contact_phone = "+54922"
        jobs[2].contact_website = "https://example.com"
        jobs[2].save()

        response = self.client.get(
            self.url,
            {"is_opportunity": "false", "contact_fields": "email,phone"},
        )
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["contact_email"], "b@example.com")

    def test_contact_fields_filter_single_field(self):
        JobResult.objects.filter(profile=self.profile, is_opportunity=False).update(
            contact_phone="",
            contact_email="",
            contact_website="",
        )
        with_email = JobResult.objects.filter(profile=self.profile, is_opportunity=False).first()
        with_email.contact_email = "lead@example.com"
        with_email.save()

        response = self.client.get(
            self.url,
            {"is_opportunity": "false", "contact_fields": "email"},
        )
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["contact_email"], "lead@example.com")
