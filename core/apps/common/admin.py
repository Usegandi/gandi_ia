from django.contrib import admin
from .models import MockModel

@admin.register(MockModel)
class MockModelAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'created_at', 'is_active')
    search_fields = ('name',)
    list_filter = ('is_active', 'created_at')
