from rest_framework import status, views
from rest_framework.response import Response

from apps.scrapers.selectors import (
    scraper_config_get_by_id,
    scraping_job_list,
    scraping_job_get,
    scraping_result_job_list,
    scraping_log_job_list,
    external_service_call_job_list,
    scraping_job_chat_preview_dict,
)
from apps.scrapers.services.trigger_service import trigger_scraping_job
from apps.scrapers.serializers import (
    ScrapingJobSerializer,
    ScrapingResultSerializer,
    ScrapingLogSerializer,
    ExternalServiceCallSerializer,
)
from apps.scrapers.pagination import ScrapingJobResultsPagination
from django.core.exceptions import ObjectDoesNotExist

class ScrapingJobListCreateApi(views.APIView):
    def get(self, request):
        config_id = request.query_params.get('config_id')
        jobs = scraping_job_list(user=request.user, config_id=config_id)
        serializer = ScrapingJobSerializer(jobs, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        config_id = request.data.get('config_id')
        if not config_id:
            return Response({"error": "config_id is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            config = scraper_config_get_by_id(user=request.user, config_id=config_id)
        except ObjectDoesNotExist:
            return Response({"error": "Config not found"}, status=status.HTTP_404_NOT_FOUND)

        try:
            job = trigger_scraping_job(config=config)
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(
            ScrapingJobSerializer(job, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )

class ScrapingJobDetailApi(views.APIView):
    def get(self, request, job_id):
        try:
            job = scraping_job_get(user=request.user, job_id=job_id)
        except ObjectDoesNotExist:
            return Response({"error": "Job not found"}, status=status.HTTP_404_NOT_FOUND)
            
        serializer = ScrapingJobSerializer(job, context={'request': request})
        return Response(serializer.data)

class ScrapingJobResultsApi(views.APIView):
    pagination_class = ScrapingJobResultsPagination

    def get(self, request, job_id):
        results = scraping_result_job_list(user=request.user, job_id=job_id)
        
        paginator = self.pagination_class()
        page = paginator.paginate_queryset(results, request, view=self)
        if page is not None:
            serializer = ScrapingResultSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)
            
        serializer = ScrapingResultSerializer(results, many=True)
        return Response(serializer.data)


class ScrapingJobLogsApi(views.APIView):
    def get(self, request, job_id):
        # We don't paginate logs inside views since they are fetched very frequently 
        # but could become very large in theory. A naive listing is fine for now.
        # Front-end could poll starting from a timestamp or a log ID.
        after_timestamp = request.query_params.get('after_timestamp')
        logs = scraping_log_job_list(user=request.user, job_id=job_id)
        
        if after_timestamp:
            logs = logs.filter(created_at__gt=after_timestamp)
            
        serializer = ScrapingLogSerializer(logs, many=True)
        return Response(serializer.data)


class ScrapingJobExternalCallsApi(views.APIView):
    def get(self, request, job_id):
        if not request.user.is_staff:
            return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

        try:
            scraping_job_get(user=request.user, job_id=job_id)
        except ObjectDoesNotExist:
            return Response({'error': 'Job not found'}, status=status.HTTP_404_NOT_FOUND)

        calls = external_service_call_job_list(user=request.user, job_id=job_id)
        serializer = ExternalServiceCallSerializer(calls, many=True)
        return Response(serializer.data)


class ScrapingJobChatPreviewApi(views.APIView):
    def get(self, request, job_id):
        if not request.user.is_staff:
            return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

        try:
            job = scraping_job_get(user=request.user, job_id=job_id)
        except ObjectDoesNotExist:
            return Response({'error': 'Job not found'}, status=status.HTTP_404_NOT_FOUND)

        return Response(scraping_job_chat_preview_dict(job=job))


class ScrapingJobRetryScoringApi(views.APIView):
    def post(self, request, job_id):
        if not request.user.is_staff:
            return Response({'error': 'Staff only'}, status=status.HTTP_403_FORBIDDEN)

        try:
            job = scraping_job_get(user=request.user, job_id=job_id)
        except ObjectDoesNotExist:
            return Response({'error': 'Job not found'}, status=status.HTTP_404_NOT_FOUND)

        from apps.scrapers.services.ingestion_service import retry_job_scoring

        processed = retry_job_scoring(job=job)
        job.refresh_from_db()
        return Response(
            {
                'processed_results': processed,
                'ai_calls_made': job.ai_calls_made,
                'credits_spent': job.credits_spent,
            },
            status=status.HTTP_200_OK,
        )
