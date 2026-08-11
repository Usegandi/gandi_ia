import logging
import os

import requests
from django.conf import settings
from django.db import transaction
from django.utils import timezone

from apps.scrapers.constants import ENABLED_SEARCH_TYPES
from apps.scrapers.models import ScraperConfig, ScrapingJob
from apps.scrapers.services.chat import is_search_config_ready
from apps.scrapers.services.search_session_service import config_to_dict

logger = logging.getLogger(__name__)

SCRAPER_URL = getattr(settings, 'SCRAPER_SERVICE_URL', 'http://scraper:8001')
CORE_URL = getattr(settings, 'CORE_SERVICE_URL', 'http://core:8000')

# DEMO read-only: con SCRAPER_TRIGGER_ENABLED=False NO se encola el job en Celery
# (evita el 500 al pulsar "Ejecutar" sin Redis/Celery). Default True para preservar
# el comportamiento normal en entornos con el pipeline completo. No re-cablea nada:
# el job se crea en PENDING y ahí queda.
SCRAPER_TRIGGER_ENABLED = os.getenv('SCRAPER_TRIGGER_ENABLED', 'True') == 'True'


def trigger_scraping_job(*, config: ScraperConfig) -> ScrapingJob:
    """Creates a scraping job and dispatches execution asynchronously."""
    if config.search_type not in ENABLED_SEARCH_TYPES:
        raise ValueError(
            f"Search type '{config.search_type}' is not enabled. "
            f"Allowed: {', '.join(sorted(ENABLED_SEARCH_TYPES))}"
        )
    if not is_search_config_ready(config_to_dict(config=config)):
        raise ValueError(
            "La búsqueda no está lista: se requieren rol, ubicación y al menos dos palabras clave."
        )

    config.is_draft = False
    config.save(update_fields=['is_draft', 'updated_at'])

    with transaction.atomic():
        job = ScrapingJob.objects.create(
            config=config,
            status=ScrapingJob.Status.PENDING,
            started_at=timezone.now(),
        )

    if SCRAPER_TRIGGER_ENABLED:
        from apps.scrapers.tasks import dispatch_scraping_job_task

        dispatch_scraping_job_task.delay(str(job.id))
    else:
        logger.info(
            "[DEMO] SCRAPER_TRIGGER_ENABLED=False: job %s creado en PENDING sin "
            "encolar Celery (demo read-only).",
            job.id,
        )
    return job


def dispatch_scraping_job(*, job_id: str) -> ScrapingJob:
    """Optimizes queries and triggers the external scraper service."""
    job = ScrapingJob.objects.select_related('config', 'config__profile').get(id=job_id)
    config = job.config

    source_map = {
        ScraperConfig.SearchType.LOCAL: "google_maps",
        ScraperConfig.SearchType.LINKEDIN_COMPANIES: "linkedin_companies",
        ScraperConfig.SearchType.LINKEDIN_POSTS: "linkedin_posts",
        ScraperConfig.SearchType.WEB: "web",
    }

    from apps.scrapers.services.ai_service import optimize_search_queries

    try:
        optimized_queries = optimize_search_queries(config=config, scraping_job=job)
    except Exception as e:
        logger.error(f"Failed to optimize search queries: {str(e)}")
        optimized_queries = [config.keywords]

    if not optimized_queries:
        optimized_queries = [config.keywords]

    job.optimized_queries = optimized_queries
    job.optimized_query = optimized_queries[0]
    job.save(update_fields=['optimized_query', 'optimized_queries'])

    source_slug = source_map.get(config.search_type, "google_maps").replace('_', '-')
    webhook_url = f"{CORE_URL}/api/scrapers/webhooks/{source_slug}/{job.id}/"

    payload = {
        "job_id": str(job.id),
        "keywords": optimized_queries[0],
        "search_queries": optimized_queries,
        "source": source_map.get(config.search_type, "google_maps"),
        "location": config.location,
        "industries": config.industries,
        "company_area": config.company_area,
        "language": config.language,
        "webhook_url": webhook_url,
        "limit": config.limit,
    }

    scraper_api_key = getattr(settings, 'SCRAPER_API_KEY', 'dummy-key-for-now')
    headers = {
        "X-API-Key": scraper_api_key,
        "Content-Type": "application/json",
    }

    base_url = SCRAPER_URL.rstrip('/')
    endpoint = f"{base_url}/scrape"

    logger.info(f"Triggering scraper at: {endpoint} with source: {payload['source']}")

    try:
        response = requests.post(endpoint, json=payload, headers=headers, timeout=120)
        response.raise_for_status()

        job.refresh_from_db()
        if job.status == ScrapingJob.Status.PENDING:
            job.status = ScrapingJob.Status.RUNNING
            job.save(update_fields=['status'])

        from apps.scrapers.services.ingestion_service import log_scraping_event

        log_scraping_event(
            job=job,
            level='INFO',
            message=f"Scraping job successfully triggered to Lambda: {endpoint}",
        )
    except requests.RequestException as e:
        job.status = ScrapingJob.Status.FAILED
        job.error_message = f"Failed to connect to scraper service: {str(e)}"
        job.completed_at = timezone.now()
        job.save(update_fields=['status', 'error_message', 'completed_at'])

        from apps.scrapers.services.ingestion_service import log_scraping_event

        log_scraping_event(job=job, level='ERROR', message=job.error_message)

    return job
