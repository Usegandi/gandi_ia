from django.db.models import QuerySet
from apps.notifications.models import Notification

def notification_list_for_user(*, user, is_read: bool = None) -> QuerySet[Notification]:
    queryset = Notification.objects.filter(user=user)
    
    if is_read is not None:
        queryset = queryset.filter(is_read=is_read)
        
    return queryset
