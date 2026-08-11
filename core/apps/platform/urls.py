from django.urls import path

from apps.platform.views import PlatformConfigAdminApi, PlatformConfigPublicApi

urlpatterns = [
    path("config/", PlatformConfigPublicApi.as_view(), name="platform_config_public"),
    path("config/admin/", PlatformConfigAdminApi.as_view(), name="platform_config_admin"),
]
