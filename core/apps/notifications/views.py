from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from apps.notifications.selectors import notification_list_for_user
from apps.notifications.services import notification_mark_all_as_read, notification_mark_as_read
from apps.notifications.serializers import NotificationSerializer
from apps.notifications.models import Notification
from django.shortcuts import get_object_or_404

class NotificationListApi(APIView):
    def get(self, request):
        notifications = notification_list_for_user(user=request.user)
        # Limit to last 20 for the bell
        notifications = notifications[:20]
        serializer = NotificationSerializer(notifications, many=True)
        
        unread_count = notification_list_for_user(user=request.user, is_read=False).count()
        
        return Response({
            'notifications': serializer.data,
            'unread_count': unread_count
        })

    def post(self, request):
        """Mark all as read"""
        count = notification_mark_all_as_read(user=request.user)
        return Response({'marked_read_count': count}, status=status.HTTP_200_OK)

class NotificationDetailApi(APIView):
    def patch(self, request, notification_id):
        """Mark single as read"""
        notification = get_object_or_404(Notification, id=notification_id, user=request.user)
        notification_mark_as_read(notification=notification)
        return Response(status=status.HTTP_204_NO_CONTENT)
