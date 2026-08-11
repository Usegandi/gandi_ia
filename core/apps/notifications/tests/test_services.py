from django.test import TestCase
from django.contrib.auth import get_user_model
from apps.notifications.models import Notification
from apps.notifications.services import (
    notification_create,
    notification_mark_as_read,
    notification_mark_all_as_read
)

User = get_user_model()

class NotificationServicesTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="test@example.com",
            password="password123"
        )

    def test_notification_create(self):
        notification = notification_create(
            user=self.user,
            message="Test Message",
            level=Notification.Level.SUCCESS
        )
        self.assertEqual(Notification.objects.count(), 1)
        self.assertEqual(notification.message, "Test Message")
        self.assertEqual(notification.level, Notification.Level.SUCCESS)
        self.assertFalse(notification.is_read)

    def test_mark_as_read(self):
        notification = notification_create(user=self.user, message="Test")
        notification_mark_as_read(notification=notification)
        notification.refresh_from_db()
        self.assertTrue(notification.is_read)

    def test_mark_all_as_read(self):
        notification_create(user=self.user, message="Msg 1")
        notification_create(user=self.user, message="Msg 2")
        
        count = notification_mark_all_as_read(user=self.user)
        self.assertEqual(count, 2)
        self.assertEqual(Notification.objects.filter(is_read=True).count(), 2)
