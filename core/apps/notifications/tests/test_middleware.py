from django.test import TestCase, RequestFactory
from django.contrib.auth import get_user_model
from django.contrib.messages.storage.fallback import FallbackStorage
from django.contrib import messages
from apps.notifications.middleware import SystemNotificationMiddleware
from apps.notifications.models import Notification

User = get_user_model()

class NotificationMiddlewareTests(TestCase):
    def setUp(self):
        self.factory = RequestFactory()
        self.user = User.objects.create_user(
            email="test@example.com",
            password="password123"
        )
        self.middleware = SystemNotificationMiddleware(lambda r: r)

    def test_middleware_captures_messages(self):
        request = self.factory.get('/')
        request.user = self.user
        
        # Manually add message storage to request
        setattr(request, '_messages', FallbackStorage(request))
        
        messages.success(request, "Success message")
        messages.error(request, "Error message")
        
        # Execute middleware
        self.middleware(request)
        
        self.assertEqual(Notification.objects.count(), 2)
        success_notif = Notification.objects.get(level=Notification.Level.SUCCESS)
        error_notif = Notification.objects.get(level=Notification.Level.ERROR)
        
        self.assertEqual(success_notif.message, "Success message")
        self.assertEqual(error_notif.message, "Error message")
