from rest_framework.pagination import PageNumberPagination

from apps.platform.models import PlatformConfig
from apps.platform.utils import resolve_pagination


class ScrapingJobResultsPagination(PageNumberPagination):
    page_size_query_param = "page_size"
    max_page_size = 100

    def get_page_size(self, request):
        pagination = resolve_pagination(PlatformConfig.load().pagination)
        configured = pagination["scraping_job_results_page_size"]
        override = request.query_params.get(self.page_size_query_param)
        if override:
            try:
                return min(max(int(override), 1), self.max_page_size)
            except (TypeError, ValueError):
                pass
        return configured

    def get_paginated_response(self, data):
        response = super().get_paginated_response(data)
        response.data["page_size"] = self.get_page_size(self.request)
        return response
