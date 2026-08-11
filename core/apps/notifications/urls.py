from django.urls import path
from apps.notifications.views import NotificationListApi, NotificationDetailApi

urlpatterns = [
    path('', NotificationListApi.as_view(), name='list'),
    path('<uuid:notification_id>/read/', NotificationDetailApi.as_view(), name='read'),
]
