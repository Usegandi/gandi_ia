import logging
from django.db import transaction
from django.utils import timezone

from apps.scrapers.models import ScrapingJob, ScrapingResult, ScrapingLog
from apps.profiles.services import job_result_create, job_result_url_already_saved, normalize_source_url

logger = logging.getLogger(__name__)

EMPTY_CONTACT_METADATA = {
    "emails": [],
    "phones": [],
    "linkedin": "",
    "instagram": "",
    "facebook": "",
    "twitter": "",
    "youtube": "",
}


def normalize_contact_metadata(metadata: dict | None) -> dict:
    """Ensures every scraped result carries the same contact metadata shape."""
    normalized = dict(EMPTY_CONTACT_METADATA)
    if not metadata:
        return normalized
    for key in EMPTY_CONTACT_METADATA:
        if key in metadata:
            normalized[key] = metadata[key]
    for key, value in metadata.items():
        if key not in normalized:
            normalized[key] = value
    return normalized


def finalize_job_after_scoring(
    *,
    job: ScrapingJob,
    success: bool,
    result_count: int = 0,
    error_message: str = "",
) -> None:
    """Marks the job terminal only after the full scoring pipeline finishes."""
    job.refresh_from_db()
    if success:
        job.status = ScrapingJob.Status.COMPLETED
        job.completed_at = timezone.now()
        job.save(update_fields=['status', 'completed_at'])
        log_scraping_event(
            job=job,
            level='INFO',
            message=f"Análisis IA completado para {result_count} resultados.",
        )
        return

    job.status = ScrapingJob.Status.FAILED
    job.error_message = error_message or "Análisis IA no completado."
    job.completed_at = timezone.now()
    job.save(update_fields=['status', 'error_message', 'completed_at'])


def scraping_result_from_raw(*, job: ScrapingJob, raw: dict) -> ScrapingResult:
    """Builds a ScrapingResult from a webhook payload item."""
    title = raw.get('title') or raw.get('name') or 'N/A'
    description = raw.get('description') or raw.get('snippet') or ''
    snippet = raw.get('snippet') or raw.get('description') or ''
    source_url = raw.get('url') or raw.get('source_url') or raw.get('website') or ''

    return ScrapingResult(
        job=job,
        name=raw.get('name') or title,
        title=title,
        company=raw.get('company', ''),
        location=raw.get('location', ''),
        description=description,
        snippet=snippet,
        source_url=source_url,
        address=raw.get('address', ''),
        phone=raw.get('phone', ''),
        email=raw.get('email', ''),
        website=raw.get('website', '') or source_url,
        rating=raw.get('rating'),
        reviews_count=raw.get('reviews_count'),
        latitude=raw.get('latitude'),
        longitude=raw.get('longitude'),
        metadata=normalize_contact_metadata(raw.get('metadata')),
    )


def log_scraping_event(*, job: ScrapingJob, level: str, message: str) -> ScrapingLog:
    """Helper to log from within Django."""
    return ScrapingLog.objects.create(job=job, level=level, message=message)


def touch_config_last_run_at(*, config) -> None:
    """Updates the linked scraper config last_run_at timestamp."""
    if config is None:
        return
    config.last_run_at = timezone.now()
    config.save(update_fields=['last_run_at'])


def score_and_ingest_results(*, job: ScrapingJob, results: list) -> bool:
    """Runs AI enrichment, scoring, filtering and JobResult persistence."""
    from apps.gandiusers.services.credit_service import deduct_user_credits, user_has_sufficient_credits
    from apps.scrapers.services.ai_service import enrich_leads_batch
    from apps.scrapers.services.scoring_service import (
        calculate_lead_score,
        compute_effective_score_threshold,
    )

    processed_opportunities = []
    seen_urls_in_batch: set[str] = set()
    user = job.config.user
    user.refresh_from_db(fields=['credits'])

    if not user_has_sufficient_credits(user=user, amount=1):
        log_scraping_event(
            job=job,
            level='WARNING',
            message="Sin créditos disponibles. Se omite el análisis IA de los resultados.",
        )
        logger.warning(
            "[INGESTION] User %s has no credits. Skipping AI scoring for job %s.",
            user.username,
            job.id,
        )
        return False

    logger.debug(f"[INGESTION] Starting semantic scoring pipeline for {len(results)} scraped items.")

    valid_leads = []
    for r in results:
        title = r.get('title') or r.get('name') or r.get('author') or 'N/A'
        company = r.get('company') or r.get('author') or r.get('name') or ''
        raw_location = r.get('location') or r.get('address') or ''
        description = (
            r.get('description') or r.get('snippet')
            or f"Encontrado via {job.config.get_search_type_display()}"
        )
        source_url = r.get('url') or r.get('website') or r.get('source_url') or ''
        normalized_url = normalize_source_url(source_url)
        if normalized_url:
            if normalized_url in seen_urls_in_batch:
                logger.debug(f"[INGESTION] Skipping duplicate URL in batch: {source_url}")
                continue
            if job_result_url_already_saved(user=job.config.user, source_url=source_url):
                logger.debug(f"[INGESTION] Skipping previously saved URL: {source_url}")
                continue
            seen_urls_in_batch.add(normalized_url)

        searchable_text = " ".join(
            part for part in (title, company, description) if part
        ).strip()

        from apps.scrapers.services.scoring_heuristics import (
            compute_company_area_affinity,
            resolve_lead_location,
        )

        location_proximity, location = resolve_lead_location(
            config_location=job.config.location or '',
            lead_location=raw_location,
            searchable_text=searchable_text,
        )
        company_area_affinity = compute_company_area_affinity(
            config_area=job.config.company_area or '',
            searchable_text=searchable_text,
        )

        valid_leads.append({
            "title": title,
            "company": company,
            "location": location,
            "description": description,
            "source_url": source_url,
            "company_area_affinity": company_area_affinity,
            "location_proximity": location_proximity,
            "raw": r
        })

    BATCH_SIZE = 10
    ai_calls_this_run = 0

    for chunk_idx in range(0, len(valid_leads), BATCH_SIZE):
        chunk = valid_leads[chunk_idx : chunk_idx + BATCH_SIZE]
        
        batch_results = enrich_leads_batch(
            config=job.config,
            leads=chunk,
            scraping_job=job,
        )
        ai_calls_this_run += 1

        results_by_idx = {}
        for res in batch_results:
            try:
                idx_str = str(res.get("lead_idx"))
                results_by_idx[idx_str] = res
            except Exception:
                pass

        for lead_idx, lead in enumerate(chunk):
            ai_data = results_by_idx.get(str(lead_idx))
            if not ai_data:
                ai_data = {
                    "rol_match_coefficient": 1.0 if not job.config.role else 0.5,
                    "keyword_intent_density": 0.5,
                    "detected_industry_affinity": 0.5,
                    "justification_summary": "Error: Gemini no retornó este índice de lead en el lote."
                }

            final_score = calculate_lead_score(
                role_match_coefficient=ai_data.get('rol_match_coefficient', 1.0),
                keyword_intent_density=ai_data.get('keyword_intent_density', 0.8),
                detected_industry_affinity=ai_data.get('detected_industry_affinity', 0.8),
                company_area_affinity=lead["company_area_affinity"],
                location_proximity=lead["location_proximity"],
            )

            processed_opportunities.append({
                'title': lead["title"],
                'company': lead["company"],
                'location': lead["location"],
                'description': lead["description"],
                'source_url': lead["source_url"],
                'match_score': final_score,
                'match_justification': ai_data.get('justification_summary', ''),
                'contact_phone': lead["raw"].get('phone', ''),
                'contact_email': lead["raw"].get('email', ''),
                'contact_website': lead["raw"].get('website', '') or lead["raw"].get('url', ''),
                'contact_address': lead["raw"].get('address', ''),
                'metadata': {
                    **lead["raw"].get('metadata', {}),
                    'ai_scores': ai_data,
                    'scoring': {
                        'final_score': final_score,
                        'company_area_affinity': lead["company_area_affinity"],
                        'location_proximity': lead["location_proximity"],
                    },
                },
            })

    if ai_calls_this_run:
        job.ai_calls_made += ai_calls_this_run
        job.save(update_fields=['ai_calls_made'])

    if not processed_opportunities:
        touch_config_last_run_at(config=job.config)
        return True

    effective_threshold = 30.0
    filtered_opportunities = [
        op for op in processed_opportunities
        if op['match_score'] >= effective_threshold
    ]
    filtered_opportunities.sort(key=lambda op: op['match_score'], reverse=True)

    skipped_for_credits = 0
    credits_spent_this_run = 0
    for op in filtered_opportunities:
        if job_result_url_already_saved(user=user, source_url=op['source_url']):
            logger.info(f"[INGESTION] Skipping duplicate lead URL: {op['source_url']}")
            continue

        if not user_has_sufficient_credits(user=user, amount=1):
            skipped_for_credits += 1
            logger.warning(
                "[INGESTION] User %s has insufficient credits to save qualified lead: %s",
                user.username,
                op['title'],
            )
            continue

        deduct_user_credits(
            user=user,
            amount=1,
            reason=f"Qualified Lead Saved (Job {job.id}): {op['title']}",
        )

        created = job_result_create(
            profile=job.config.profile,
            title=op['title'],
            company=op['company'],
            location=op['location'],
            description=op['description'],
            source_url=op['source_url'],
            match_score=op['match_score'],
            match_justification=op['match_justification'],
            contact_phone=op['contact_phone'],
            contact_email=op['contact_email'],
            contact_website=op['contact_website'],
            contact_address=op['contact_address'],
            scraper_config=job.config,
            metadata=op['metadata'],
        )
        if created is None:
            continue
        credits_spent_this_run += 1

    if credits_spent_this_run:
        job.credits_spent += credits_spent_this_run
        job.save(update_fields=['credits_spent'])

    if skipped_for_credits:
        log_scraping_event(
            job=job,
            level='WARNING',
            message=(
                f"Créditos insuficientes: se omitieron {skipped_for_credits} "
                "lead(s) calificados sin interrumpir el resto del batch."
            ),
        )

    touch_config_last_run_at(config=job.config)
    return True


def scraping_result_to_raw(*, item: ScrapingResult) -> dict:
    """Rebuilds a webhook-style payload item from a persisted ScrapingResult."""
    return {
        'title': item.title or item.name,
        'name': item.name,
        'company': item.company,
        'location': item.location,
        'description': item.description or item.snippet,
        'snippet': item.snippet,
        'url': item.source_url or item.website,
        'website': item.website,
        'phone': item.phone,
        'email': item.email,
        'address': item.address,
        'metadata': normalize_contact_metadata(item.metadata),
    }


def retry_job_scoring(*, job: ScrapingJob) -> int:
    """Re-runs AI scoring for a job using persisted ScrapingResult rows."""
    results = [scraping_result_to_raw(item=item) for item in job.items.all()]
    if not results:
        log_scraping_event(job=job, level='WARNING', message='No hay resultados para reintentar el análisis IA.')
        return 0

    log_scraping_event(
        job=job,
        level='INFO',
        message=f"Reintentando análisis IA para {len(results)} resultados...",
    )
    success = score_and_ingest_results(job=job, results=results)
    finalize_job_after_scoring(
        job=job,
        success=success,
        result_count=len(results),
        error_message="Sin créditos disponibles para análisis IA.",
    )
    return len(results) if success else 0


@transaction.atomic
def process_webhook_payload(*, job: ScrapingJob, payload: dict):
    """Processes incoming webhook payload: status, logs, raw results, then queues scoring."""
    status = payload.get('status')
    logs = payload.get('logs', [])
    results = payload.get('results', [])
    error_message = payload.get('error_message')
    requests_count = payload.get('requests_count')

    if requests_count is not None:
        job.requests_needed = requests_count
        job.save(update_fields=['requests_needed'])

    terminal_status = status in (ScrapingJob.Status.COMPLETED, ScrapingJob.Status.FAILED)
    scraper_failed = status == ScrapingJob.Status.FAILED or bool(error_message)

    if scraper_failed:
        if error_message:
            job.error_message = error_message
        job.status = ScrapingJob.Status.FAILED
        job.completed_at = timezone.now()
        job.save(update_fields=['status', 'error_message', 'completed_at'])
    elif status == ScrapingJob.Status.RUNNING and job.status not in (
        ScrapingJob.Status.COMPLETED,
        ScrapingJob.Status.FAILED,
    ):
        job.status = ScrapingJob.Status.RUNNING
        job.save(update_fields=['status'])

    log_instances = [
        ScrapingLog(
            job=job,
            level=log.get('level', 'INFO'),
            message=log.get('message', ''),
        )
        for log in logs if log.get('message')
    ]
    if log_instances:
        ScrapingLog.objects.bulk_create(log_instances)

    result_instances = [scraping_result_from_raw(job=job, raw=r) for r in results]

    if not result_instances:
        if job.status != ScrapingJob.Status.FAILED and terminal_status:
            job.status = ScrapingJob.Status.COMPLETED
            job.completed_at = timezone.now()
            job.save(update_fields=['status', 'completed_at'])
            touch_config_last_run_at(config=job.config)
        return job

    logger.debug(f"[INGESTION] Saving {len(result_instances)} raw results for Job ID: {job.id}")
    ScrapingResult.objects.bulk_create(result_instances)

    job.status = ScrapingJob.Status.RUNNING
    job.completed_at = None
    job.save(update_fields=['status', 'completed_at'])

    log_scraping_event(
        job=job,
        level='INFO',
        message=f"Recibidos {len(results)} resultados. Encolando análisis IA...",
    )

    from apps.scrapers.tasks import process_job_results_scoring
    process_job_results_scoring.delay(str(job.id), results)

    return job
