from django.contrib import messages
from apps.notifications.services import notification_create
from apps.notifications.models import Notification

class SystemNotificationMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)

        # Only process if user is authenticated
        if hasattr(request, 'user') and request.user.is_authenticated:
            storage = messages.get_messages(request)
            for message in storage:
                # Map Django message levels to Notification levels
                level_map = {
                    messages.INFO: Notification.Level.INFO,
                    messages.SUCCESS: Notification.Level.SUCCESS,
                    messages.WARNING: Notification.Level.WARNING,
                    messages.ERROR: Notification.Level.ERROR,
                }
                
                notification_level = level_map.get(message.level, Notification.Level.INFO)
                
                # Persist the message as a notification
                notification_create(
                    user=request.user,
                    message=str(message),
                    level=notification_level
                )
            
            # Since we iterate over all messages, they are marked as used.
            # If other middleware needs them, we might need to re-add them or handle with care.
            # But here our goal is to "consume" them and move them to our persistent system.

        return response
