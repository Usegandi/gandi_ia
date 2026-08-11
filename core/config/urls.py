"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include, re_path
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve
from django.http import HttpResponse, HttpResponseRedirect
import os

urlpatterns = [
    path('test-django/', lambda r: HttpResponse("Core is REACHABLE!")),
    re_path(r'^panel-control/', admin.site.urls),
    # Redirect legacy paths to the new hyphenated one
    re_path(r'^admin/.*$', lambda r: HttpResponseRedirect('/panel-control/')),
    re_path(r'^panel_control/.*$', lambda r: HttpResponseRedirect('/panel-control/')),
    re_path(r'^control_panel/.*$', lambda r: HttpResponseRedirect('/panel-control/')),
    path('api/users/', include('apps.gandiusers.urls')),
    path('api/profiles/', include('apps.profiles.urls')),
    path('api/scrapers/', include('apps.scrapers.urls')),
    path('api/notifications/', include('apps.notifications.urls')),
    path('api/portfolio/', include('apps.portfolio.urls')),
    path('api/common/', include('apps.common.urls')),
    path('api/platform/', include('apps.platform.urls')),

    
    # Media files (Only if needed, Nginx handles this in prod)
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
