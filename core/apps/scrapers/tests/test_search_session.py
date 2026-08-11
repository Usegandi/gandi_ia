from django.test import TestCase
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError

from apps.profiles.models import ProfessionalProfile
from apps.scrapers.models import ScraperConfig
from apps.scrapers.models.chat_models import ScraperChatSession
from apps.scrapers.services.search_session_service import (
    PROFILE_REQUIRED_ERROR,
    create_search_session,
    reset_search_session,
)
from apps.scrapers.models.chat_models import ScraperChatMessage

User = get_user_model()


class SearchSessionServiceTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="greko", email="a@a.com", password="password123")
        self.profile = ProfessionalProfile.objects.create(user=self.user, title="Greko")

    def test_create_search_session_requires_profile(self):
        user_without_profile = User.objects.create_user(
            username="newbie",
            email="new@a.com",
            password="password123",
        )

        with self.assertRaisesMessage(ValidationError, PROFILE_REQUIRED_ERROR):
            create_search_session(user=user_without_profile)

        self.assertEqual(ProfessionalProfile.objects.filter(user=user_without_profile).count(), 0)
        self.assertEqual(ScraperChatSession.objects.filter(user=user_without_profile).count(), 0)

    def test_create_search_session_links_existing_profile(self):
        session = create_search_session(user=self.user)

        self.assertEqual(ProfessionalProfile.objects.filter(user=self.user).count(), 1)
        self.assertEqual(session.config.profile_id, self.profile.id)
        self.assertTrue(session.config.is_draft)

    def test_create_search_session_reuses_existing_draft(self):
        first = create_search_session(user=self.user)
        second = create_search_session(user=self.user)
        self.assertEqual(first.id, second.id)
        self.assertEqual(ScraperChatSession.objects.filter(user=self.user).count(), 1)
        self.assertEqual(ScraperConfig.objects.filter(user=self.user, is_draft=True).count(), 1)

    def test_create_search_session_starts_with_opening_message(self):
        session = create_search_session(user=self.user)
        from apps.scrapers.services.chat import build_opening_message

        messages = list(session.messages.order_by("created_at"))
        self.assertEqual(len(messages), 1)
        self.assertEqual(messages[0].sender, ScraperChatMessage.SenderType.ASSISTANT)
        self.assertEqual(messages[0].content, build_opening_message(session=session))

    def test_ensure_opening_message_replaces_stale_welcome(self):
        from apps.scrapers.services.chat import ensure_opening_message, build_opening_message

        session = create_search_session(user=self.user)
        session.messages.all().delete()
        stale = (
            "¡Hola! Soy tu asistente de búsqueda en Gandi. "
            "Veo que tu perfil activo es **Greko**. "
            "**Para empezar: ¿qué tipo de proyecto?**"
        )
        msg = ScraperChatMessage.objects.create(
            session=session,
            sender=ScraperChatMessage.SenderType.ASSISTANT,
            content=stale,
        )

        ensure_opening_message(session=session)

        msg.refresh_from_db()
        self.assertEqual(msg.content, build_opening_message(session=session))
        self.assertNotIn("**", msg.content)

    def test_create_search_session_reuses_after_execute(self):
        session = create_search_session(user=self.user)
        session.config.is_draft = False
        session.config.save(update_fields=['is_draft', 'updated_at'])

        reused = create_search_session(user=self.user)

        self.assertEqual(session.id, reused.id)
        self.assertEqual(ScraperChatSession.objects.filter(user=self.user).count(), 1)

    def test_reset_search_session_archives_executed_config(self):
        session = create_search_session(user=self.user)
        session.config.is_draft = False
        session.config.save(update_fields=['is_draft', 'updated_at'])

        archived = reset_search_session(user=self.user)

        session.config.refresh_from_db()
        self.assertEqual(archived, 1)
        self.assertTrue(session.config.is_archived)

    def test_reset_search_session_starts_fresh_draft(self):
        first = create_search_session(user=self.user)
        ScraperChatMessage.objects.create(
            session=first,
            sender=ScraperChatMessage.SenderType.USER,
            content="Busco trabajo React",
        )
        first.config.role = "React Dev"
        first.config.keywords = "react,typescript"
        first.config.location = "Remoto"
        first.config.save()

        reset_search_session(user=self.user)
        second = create_search_session(user=self.user)

        self.assertNotEqual(first.id, second.id)
        first.config.refresh_from_db()
        self.assertTrue(first.config.is_archived)
        self.assertTrue(second.config.is_draft)
        self.assertFalse(second.config.is_archived)
        self.assertEqual(second.config.role, "")
        self.assertEqual(ScraperChatMessage.objects.filter(session=second).count(), 1)
