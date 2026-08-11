from rest_framework import status, views
from rest_framework.response import Response
from django.core.exceptions import ObjectDoesNotExist

from apps.scrapers.models import ExternalServiceCall, ScrapingJob
from apps.scrapers.permissions import ScraperWebhookPermission
from apps.scrapers.services.external_call_service import record_external_call


class ExternalCallLogApi(views.APIView):
    """Receives external provider call logs from the scraper service."""
    authentication_classes = []
    permission_classes = [ScraperWebhookPermission]

    def post(self, request):
        job_id = request.data.get('job_id')
        if not job_id:
            return Response({'error': 'job_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            job = ScrapingJob.objects.select_related('config__user').get(id=job_id)
        except ObjectDoesNotExist:
            return Response({'error': 'Job not found'}, status=status.HTTP_404_NOT_FOUND)

        provider = request.data.get('provider', ExternalServiceCall.Provider.SCRAPINGBEE)
        operation = request.data.get('operation', ExternalServiceCall.Operation.GOOGLE_SEARCH)
        call_status = request.data.get('status', ExternalServiceCall.Status.ERROR)

        record_external_call(
            user=job.config.user,
            provider=provider,
            operation=operation,
            status=call_status,
            request_body=request.data.get('request_body') or {},
            response_body=request.data.get('response_body') or {},
            http_status=request.data.get('http_status'),
            duration_ms=request.data.get('duration_ms'),
            error_message=request.data.get('error_message', ''),
            scraping_job=job,
        )
        return Response({'status': 'logged'}, status=status.HTTP_201_CREATED)
