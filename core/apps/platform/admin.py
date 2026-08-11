from django.contrib import admin
from django.utils.html import format_html

from apps.platform.models import PlatformConfig
from apps.platform.selectors import platform_config_invalidate


@admin.register(PlatformConfig)
class PlatformConfigAdmin(admin.ModelAdmin):
    fieldsets = (
        ("Marca", {
            "fields": ("site_name", "assistant_name", "site_tagline", "logo", "logo_preview"),
        }),
        ("Chat IA", {
            "fields": ("chat_opening_message",),
            "description": "Usá {assistant_name} y {site_name} como placeholders.",
        }),
        ("Defaults de búsqueda", {
            "fields": ("scraper_defaults",),
        }),
        ("Créditos por plan", {
            "fields": ("plan_credits", "default_user_credits"),
            "description": "free = registro; launchpad, professional, agency = planes pagos.",
        }),
        ("Paginación", {
            "fields": ("pagination",),
        }),
        ("Gemini API", {
            "fields": ("gemini_settings",),
            "description": (
                "Reintentos ante timeout y 503. Claves: retry_max_on_timeout, "
                "retry_max_on_503, retry_delay_seconds."
            ),
        }),
        ("Textos de la app", {
            "fields": ("ui_texts",),
            "description": "JSON por sección (meta, dashboard, scrapers, auth, sidebar).",
        }),
        ("Sistema", {
            "fields": ("updated_at",),
        }),
    )
    readonly_fields = ("updated_at", "logo_preview")

    def has_add_permission(self, request):
        return not PlatformConfig.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def logo_preview(self, obj):
        if obj.logo:
            return format_html('<img src="{}" style="max-height:80px;" />', obj.logo.url)
        return "—"

    logo_preview.short_description = "Vista previa"

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        platform_config_invalidate()
