from rest_framework.pagination import PageNumberPagination

from apps.platform.models import PlatformConfig
from apps.platform.utils import resolve_pagination


def _is_opportunities_list(request) -> bool:
    raw = request.query_params.get("is_opportunity")
    if raw is None:
        return False
    return raw.lower() in ("true", "1", "yes")


class JobResultsPagination(PageNumberPagination):
    page_size_query_param = "page_size"
    max_page_size = 100

    def get_page_size(self, request):
        pagination = resolve_pagination(PlatformConfig.load().pagination)
        configured = (
            pagination["opportunities_page_size"]
            if _is_opportunities_list(request)
            else pagination["job_results_page_size"]
        )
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
