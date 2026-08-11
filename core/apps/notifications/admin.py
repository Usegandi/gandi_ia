from django.contrib import admin
from .models import Notification

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'level', 'message_snippet', 'is_read', 'created_at')
    list_filter = ('level', 'is_read', 'created_at')
    search_fields = ('user__email', 'message')
    readonly_fields = ('created_at', 'updated_at')

    def message_snippet(self, obj):
        return obj.message[:50]
    message_snippet.short_description = 'Message'
