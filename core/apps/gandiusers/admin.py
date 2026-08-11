from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

@admin.register(User)
class GandiUserAdmin(UserAdmin):
    """
    Custom admin interface for the Gandi User model.
    """
    list_display = ('username', 'email', 'credits', 'debug_trace', 'first_name', 'last_name', 'is_staff')
    search_fields = ('username', 'email', 'first_name', 'last_name')
    ordering = ('username',)
    
    # Add custom fields to fieldsets
    fieldsets = UserAdmin.fieldsets + (
        ('Información adicional', {
            'fields': ('bio', 'credits', 'debug_trace'),
        }),
    )
    
    # Add custom fields to add_fieldsets
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Información adicional', {
            'fields': ('email', 'bio', 'credits'),
        }),
    )
