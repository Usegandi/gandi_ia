from django.urls import path
from apps.scrapers.views import (
    ScraperConfigListCreateApi,
    ScraperConfigDetailApi,
    ScrapingJobListCreateApi,
    ScrapingJobDetailApi,
    ScrapingJobResultsApi,
    ScrapingJobLogsApi,
    ScrapingJobExternalCallsApi,
    ScrapingJobChatPreviewApi,
    ScrapingJobRetryScoringApi,
    WebhookReceiveApi,
    ExternalCallLogApi,
    ScraperChatApi,
    SearchSessionListCreateApi,
    SearchSessionDetailApi,
    SearchSessionConfigApi,
)

urlpatterns = [
    path('configs/', ScraperConfigListCreateApi.as_view(), name='scraper-config-list'),
    path('configs/<int:config_id>/', ScraperConfigDetailApi.as_view(), name='scraper-config-detail'),

    # Unified search session (chat + config)
    path('sessions/', SearchSessionListCreateApi.as_view(), name='search-session-list'),
    path('sessions/<int:session_id>/', SearchSessionDetailApi.as_view(), name='search-session-detail'),
    path('sessions/<int:session_id>/config/', SearchSessionConfigApi.as_view(), name='search-session-config'),
    path('chat/', ScraperChatApi.as_view(), name='scraper-chat'),

    # Jobs endpoints
    path('jobs/', ScrapingJobListCreateApi.as_view(), name='scraping-job-list'),
    path('jobs/<uuid:job_id>/', ScrapingJobDetailApi.as_view(), name='scraping-job-detail'),
    path('jobs/<uuid:job_id>/results/', ScrapingJobResultsApi.as_view(), name='scraping-job-results'),
    path('jobs/<uuid:job_id>/logs/', ScrapingJobLogsApi.as_view(), name='scraping-job-logs'),
    path('jobs/<uuid:job_id>/external-calls/', ScrapingJobExternalCallsApi.as_view(), name='scraping-job-external-calls'),
    path('jobs/<uuid:job_id>/chat-preview/', ScrapingJobChatPreviewApi.as_view(), name='scraping-job-chat-preview'),
    path('jobs/<uuid:job_id>/retry-scoring/', ScrapingJobRetryScoringApi.as_view(), name='scraping-job-retry-scoring'),

    path('webhooks/<slug:source_slug>/<uuid:job_id>/', WebhookReceiveApi.as_view(), name='scraping-webhook-receive'),
    path('external-calls/', ExternalCallLogApi.as_view(), name='external-call-log'),
]
