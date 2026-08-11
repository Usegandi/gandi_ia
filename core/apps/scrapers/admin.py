from django.contrib import admin
from .models import ScraperConfig, ScrapingJob, ScrapingResult, ScrapingLog, ScraperChatSession, ScraperChatMessage, ExternalServiceCall

@admin.register(ScraperConfig)
class ScraperConfigAdmin(admin.ModelAdmin):
    list_display = ('name', 'search_type', 'is_active', 'created_at')
    list_filter = ('search_type', 'is_active')
    search_fields = ('name',)

@admin.register(ScrapingJob)
class ScrapingJobAdmin(admin.ModelAdmin):
    list_display = ('id', 'config', 'get_original_query', 'status', 'optimized_query', 'created_at', 'updated_at')
    list_filter = ('status', 'created_at')
    search_fields = ('id', 'config__name', 'optimized_query')

    def get_original_query(self, obj):
        return obj.config.keywords
    get_original_query.short_description = 'Query Original'

@admin.register(ScrapingResult)
class ScrapingResultAdmin(admin.ModelAdmin):
    list_display = ('name', 'title', 'job', 'source_url', 'email', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name', 'job__id', 'email')

@admin.register(ScrapingLog)
class ScrapingLogAdmin(admin.ModelAdmin):
    list_display = ('job', 'level', 'message_snippet', 'created_at')
    list_filter = ('level', 'created_at')
    search_fields = ('job__id', 'message')

    def message_snippet(self, obj):
        return obj.message[:50]
    message_snippet.short_description = 'Message'

import json
from django.utils.html import format_html

class ScraperChatMessageInline(admin.TabularInline):
    model = ScraperChatMessage
    extra = 0
    readonly_fields = ('sender', 'content', 'pretty_extracted_config', 'created_at')
    exclude = ('extracted_config',)
    can_delete = False

    def pretty_extracted_config(self, obj):
        return format_html(
            '<pre style="margin:0; background:#1e1e1e; color:#d4d4d4; padding:8px; border-radius:4px; font-family:monospace; font-size:12px; border: 1px solid #333; line-height: 1.4;">{}</pre>',
            json.dumps(obj.extracted_config, indent=2, ensure_ascii=False)
        )
    pretty_extracted_config.short_description = 'Configuración Extraída'

@admin.register(ScraperChatSession)
class ScraperChatSessionAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'pretty_final_config', 'created_at', 'updated_at')
    list_filter = ('user', 'created_at', 'updated_at')
    search_fields = ('user__username', 'user__email')
    ordering = ('user', '-updated_at')
    readonly_fields = ('pretty_final_config',)
    exclude = ('final_config',)
    inlines = [ScraperChatMessageInline]

    def pretty_final_config(self, obj):
        return format_html(
            '<pre style="margin:0; background:#1e1e1e; color:#d4d4d4; padding:8px; border-radius:4px; font-family:monospace; font-size:12px; border: 1px solid #333; line-height: 1.4;">{}</pre>',
            json.dumps(obj.final_config, indent=2, ensure_ascii=False)
        )
    pretty_final_config.short_description = 'Configuración Final'

@admin.register(ScraperChatMessage)
class ScraperChatMessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'get_user', 'session', 'sender', 'pretty_extracted_config', 'created_at')
    list_filter = ('session__user', 'session', 'sender', 'created_at')
    search_fields = ('session__id', 'content', 'session__user__username')
    ordering = ('session__user', 'session', 'created_at')
    readonly_fields = ('pretty_extracted_config',)
    exclude = ('extracted_config',)

    def get_user(self, obj):
        return obj.session.user
    get_user.short_description = 'Usuario'

    def pretty_extracted_config(self, obj):
        return format_html(
            '<pre style="margin:0; background:#1e1e1e; color:#d4d4d4; padding:8px; border-radius:4px; font-family:monospace; font-size:12px; border: 1px solid #333; line-height: 1.4;">{}</pre>',
            json.dumps(obj.extracted_config, indent=2, ensure_ascii=False)
        )
    pretty_extracted_config.short_description = 'Configuración Extraída'


@admin.register(ExternalServiceCall)
class ExternalServiceCallAdmin(admin.ModelAdmin):
    list_display = ('created_at', 'provider', 'operation', 'status', 'user', 'scraping_job', 'verbose_trace', 'duration_ms')
    list_filter = ('provider', 'operation', 'status', 'verbose_trace', 'created_at')
    search_fields = ('user__username', 'scraping_job__id', 'error_message')
    readonly_fields = ('created_at',)
    ordering = ('-created_at',)
