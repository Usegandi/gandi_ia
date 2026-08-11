from datetime import timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from apps.profiles.models import ProfessionalProfile
from apps.scrapers.models import ExternalServiceCall, ScraperConfig, ScrapingJob
from apps.scrapers.models.chat_models import ScraperChatMessage, ScraperChatSession
from apps.scrapers.services.external_call_service import record_external_call

User = get_user_model()


class ScrapingJobChatPreviewApiTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            username='owner',
            email='owner@example.com',
            password='pass',
        )
        self.staff = User.objects.create_user(
            username='staff',
            email='staff@example.com',
            password='pass',
            is_staff=True,
        )
        self.profile = ProfessionalProfile.objects.create(user=self.owner, title='Dev')
        self.config = ScraperConfig.objects.create(
            user=self.owner,
            profile=self.profile,
            name='Owner config',
            keywords='react, node',
            search_type=ScraperConfig.SearchType.WEB,
        )
        self.session = ScraperChatSession.objects.create(user=self.owner, config=self.config)
        self.job = ScrapingJob.objects.create(
            config=self.config,
            started_at=timezone.now(),
        )
        self.url = reverse('scraping-job-chat-preview', kwargs={'job_id': self.job.id})

    def _create_message(self, *, sender, content, offset_seconds):
        created_at = self.job.started_at + timedelta(seconds=offset_seconds)
        message = ScraperChatMessage.objects.create(
            session=self.session,
            sender=sender,
            content=content,
        )
        ScraperChatMessage.objects.filter(pk=message.pk).update(created_at=created_at)
        message.refresh_from_db()
        return message

    def test_staff_gets_messages_before_execution_only(self):
        self._create_message(
            sender=ScraperChatMessage.SenderType.ASSISTANT,
            content='Hola',
            offset_seconds=-120,
        )
        self._create_message(
            sender=ScraperChatMessage.SenderType.USER,
            content='Busco trabajo',
            offset_seconds=-60,
        )
        self._create_message(
            sender=ScraperChatMessage.SenderType.ASSISTANT,
            content='Después de ejecutar',
            offset_seconds=60,
        )

        record_external_call(
            user=self.owner,
            chat_session=self.session,
            provider=ExternalServiceCall.Provider.GEMINI,
            operation=ExternalServiceCall.Operation.CHAT,
            status=ExternalServiceCall.Status.SUCCESS,
            response_body={
                'usageMetadata': {
                    'promptTokenCount': 100,
                    'candidatesTokenCount': 40,
                    'totalTokenCount': 140,
                }
            },
        )
        ExternalServiceCall.objects.filter(chat_session=self.session).update(
            created_at=self.job.started_at - timedelta(seconds=30)
        )

        self.client.force_login(self.staff)
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['session_id'], self.session.id)
        self.assertEqual(response.data['user_messages'], 1)
        self.assertEqual(response.data['assistant_messages'], 1)
        self.assertEqual(response.data['total_tokens'], 140)
        self.assertEqual(len(response.data['messages']), 2)
        self.assertEqual(response.data['messages'][0]['content'], 'Hola')
        self.assertEqual(response.data['messages'][1]['content'], 'Busco trabajo')

    def test_non_staff_forbidden(self):
        self.client.force_login(self.owner)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
