from rest_framework import status, views
from rest_framework.response import Response
from django.core.exceptions import ObjectDoesNotExist

from apps.scrapers.models import ScrapingJob
from apps.scrapers.permissions import ScraperWebhookPermission
from apps.scrapers.services.ingestion_service import process_webhook_payload


class WebhookReceiveApi(views.APIView):
    authentication_classes = []
    permission_classes = [ScraperWebhookPermission]

    def post(self, request, source_slug, job_id):
        try:
            job = ScrapingJob.objects.get(id=job_id)
        except ObjectDoesNotExist:
            return Response({"error": "Job not found"}, status=status.HTTP_404_NOT_FOUND)

        process_webhook_payload(job=job, payload=request.data)
        return Response({"status": "received"}, status=status.HTTP_200_OK)
