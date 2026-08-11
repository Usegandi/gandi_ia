from django.urls import path
from apps.profiles.views import (
    DashboardStatsApi,
    ProfileListCreateApi,
    ProfileDetailApi,
    JobResultListApi,
    JobBulkActionApi,
    JobResultConvertApi,
    JobResultNotesApi
)

urlpatterns = [
    path('dashboard/', DashboardStatsApi.as_view(), name='dashboard_stats'),
    path('job-results/', JobResultListApi.as_view(), name='job_results_list'),
    path('job-results/bulk/', JobBulkActionApi.as_view(), name='job_bulk_action'),
    path('job-results/<int:job_id>/convert/', JobResultConvertApi.as_view(), name='job_convert'),
    path('job-results/<int:job_id>/notes/', JobResultNotesApi.as_view(), name='job_notes'),
    path('', ProfileListCreateApi.as_view(), name='profile_list_create'),
    path('<int:profile_id>/', ProfileDetailApi.as_view(), name='profile_detail'),
]
