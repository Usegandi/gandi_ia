import logging
from celery import shared_task
from django.db import transaction

from apps.scrapers.models import ScrapingJob
from apps.scrapers.services.ingestion_service import (
    finalize_job_after_scoring,
    log_scraping_event,
    score_and_ingest_results,
)

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=2, default_retry_delay=30)
def dispatch_scraping_job_task(self, job_id: str):
    """Triggers query optimization and the external scraper for a pending job."""
    from apps.scrapers.services.trigger_service import dispatch_scraping_job

    try:
        dispatch_scraping_job(job_id=job_id)
    except ScrapingJob.DoesNotExist:
        logger.error(f"[CELERY] ScrapingJob {job_id} not found for dispatch task.")
    except Exception as exc:
        logger.exception(f"[CELERY] Dispatch failed for job {job_id}: {exc}")
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=2, default_retry_delay=30)
def process_job_results_scoring(self, job_id: str, results: list):
    """Runs AI scoring and JobResult ingestion asynchronously after scraping."""
    try:
        job = ScrapingJob.objects.select_related('config', 'config__profile', 'config__user').get(id=job_id)
    except ScrapingJob.DoesNotExist:
        logger.error(f"[CELERY] ScrapingJob {job_id} not found for scoring task.")
        return

    try:
        with transaction.atomic():
            success = score_and_ingest_results(job=job, results=results)
        finalize_job_after_scoring(
            job=job,
            success=success,
            result_count=len(results),
            error_message="Sin créditos disponibles para análisis IA.",
        )
    except Exception as exc:
        logger.exception(f"[CELERY] Scoring failed for job {job_id}: {exc}")
        log_scraping_event(
            job=job,
            level='ERROR',
            message=f"Error en análisis IA: {str(exc)[:200]}",
        )
        if self.request.retries >= self.max_retries:
            finalize_job_after_scoring(
                job=job,
                success=False,
                error_message=str(exc)[:500],
            )
            return
        raise self.retry(exc=exc)
