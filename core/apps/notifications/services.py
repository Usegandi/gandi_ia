from django.utils import timezone
from apps.notifications.models import Notification

def notification_create(
    *,
    user,
    message: str,
    level: str = Notification.Level.INFO
) -> Notification:
    notification = Notification(
        user=user,
        message=message,
        level=level
    )
    notification.full_clean()
    notification.save()
    return notification

def notification_mark_as_read(*, notification: Notification) -> Notification:
    notification.is_read = True
    notification.save()
    return notification

def notification_mark_all_as_read(*, user) -> int:
    return Notification.objects.filter(user=user, is_read=False).update(is_read=True)
