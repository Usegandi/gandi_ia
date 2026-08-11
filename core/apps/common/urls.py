"""
URL routing for the common app.
"""
from django.urls import path
from apps.common.views.sentry_views import DjangoSentryTestView, ScraperSentryTestView, SentryDiagnosticsView

app_name = 'common'

urlpatterns = [
    path('sentry-test/django/', DjangoSentryTestView.as_view(), name='sentry-test-django'),
    path('sentry-test/scraper/', ScraperSentryTestView.as_view(), name='sentry-test-scraper'),
    path('sentry-diagnostics/', SentryDiagnosticsView.as_view(), name='sentry-diagnostics'),
]
