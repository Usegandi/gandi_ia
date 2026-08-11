from django.db import transaction
from typing import List, Optional, Dict, Any
import logging
import urllib.parse

from apps.profiles.models import ProfessionalProfile, Skill, JobResult, OpportunityTag, JobResultNote
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError

User = get_user_model()
logger = logging.getLogger(__name__)

@transaction.atomic
def profile_create(*, user: User, title: str, skill_names: List[str], description: str = "") -> ProfessionalProfile:
    """
    Creates a professional profile with skills in a single atomic transaction.
    """
    if ProfessionalProfile.objects.filter(user=user, title=title).exists():
        raise ValidationError(f"Already have a profile with title '{title}' for this user.")

    profile = ProfessionalProfile.objects.create(
        user=user,
        title=title,
        description=(description or "").strip(),
    )
    
    for skill_name in skill_names:
        Skill.objects.create(profile=profile, name=skill_name.strip())

    return profile

@transaction.atomic
def profile_update(
    *,
    profile: ProfessionalProfile,
    title: Optional[str] = None,
    skill_names: Optional[List[str]] = None,
    description: Optional[str] = None,
) -> ProfessionalProfile:
    """
    Updates a professional profile and its skills.
    """
    if title:
        profile.title = title
    if description is not None:
        profile.description = description.strip()
    
    profile.full_clean()
    profile.save()

    if skill_names is not None:
        # Sync skills: delete removed ones, add new ones
        current_skills = {s.name: s for s in profile.skills.all()}
        new_skill_names = [s.strip() for s in skill_names]
        
        # Delete skills not in the new list
        for name, skill in current_skills.items():
            if name not in new_skill_names:
                skill.delete()
        
        # Add new skills
        for name in new_skill_names:
            if name not in current_skills:
                Skill.objects.create(profile=profile, name=name)

    return profile

@transaction.atomic
def profile_delete(*, profile: ProfessionalProfile) -> None:
    """
    Deletes a professional profile.
    """
    profile.delete()


def normalize_source_url(url: str) -> str:
    """Normalizes a URL for per-user deduplication comparisons."""
    url = (url or "").strip()
    if not url:
        return ""
    if "://" not in url:
        url = f"https://{url}"
    parsed = urllib.parse.urlparse(url)
    if not parsed.netloc:
        return url.lower().rstrip("/")

    netloc = parsed.netloc.lower()
    if netloc.startswith("www."):
        netloc = netloc[4:]
    path = parsed.path.rstrip("/") or ""
    query_pairs = urllib.parse.parse_qsl(parsed.query, keep_blank_values=True)
    filtered_query = [
        (key, value) for key, value in query_pairs
        if not key.lower().startswith("utm_")
    ]
    query = urllib.parse.urlencode(filtered_query)
    normalized = f"{netloc}{path}"
    if query:
        normalized = f"{normalized}?{query}"
    return normalized


def job_result_url_already_saved(*, user: User, source_url: str) -> bool:
    """Returns True when the user already has a JobResult for this normalized URL."""
    normalized = normalize_source_url(source_url)
    if not normalized:
        return False

    existing_urls = (
        JobResult.objects.filter(profile__user=user)
        .exclude(source_url="")
        .values_list("source_url", flat=True)
    )
    return any(normalize_source_url(existing_url) == normalized for existing_url in existing_urls)


@transaction.atomic
def job_result_create(
    *, 
    profile: ProfessionalProfile,
    title: str,
    company: str = "",
    location: str = "",
    description: str = "",
    source_url: str = "",
    match_score: float = 0.0,
    match_justification: str = "",
    contact_phone: str = "",
    contact_email: str = "",
    contact_website: str = "",
    contact_address: str = "",
    scraper_config: Optional[Any] = None,
    metadata: Optional[Dict[str, Any]] = None
) -> Optional[JobResult]:
    """Creates a JobResult linked to a profile, skipping duplicates by source_url per user."""
    if job_result_url_already_saved(user=profile.user, source_url=source_url):
        logger.info(
            "[PROFILES] Skipping duplicate JobResult for user %s: %s",
            profile.user_id,
            source_url,
        )
        return None

    job_result = JobResult.objects.create(
        profile=profile,
        title=title,
        company=company,
        location=location,
        description=description,
        source_url=source_url,
        match_score=match_score,
        match_justification=match_justification,
        contact_phone=contact_phone,
        contact_email=contact_email,
        contact_website=contact_website,
        contact_address=contact_address,
        scraper_config=scraper_config,
        metadata=metadata or {},
    )

    return job_result
    
@transaction.atomic
def job_result_bulk_delete(*, user: User, job_ids: List[int]) -> int:
    """
    Deletes multiple JobResults for a specific user.
    Returns the number of deleted items.
    """
    to_delete = JobResult.objects.filter(id__in=job_ids, profile__user=user)
    count = to_delete.count()
    to_delete.delete()
    return count

@transaction.atomic
def job_result_bulk_tag(*, user: User, job_ids: List[int], tag_names: List[str]) -> None:
    """
    Applies tags to multiple JobResults. Creates tags if they don't exist.
    """
    # 1. Ensure tags exist for this user
    tags = []
    for name in tag_names:
        tag, _ = OpportunityTag.objects.get_or_create(user=user, name=name.strip())
        tags.append(tag)
    
    # 2. Assign tags to selected jobs belonging to the user
    jobs = JobResult.objects.filter(id__in=job_ids, profile__user=user)
    for job in jobs:
        job.tags.add(*tags)

@transaction.atomic
def job_result_convert_to_opportunity(*, user: User, job_id: int) -> JobResult:
    """Marks a job result as a saved opportunity."""
    job_result = JobResult.objects.get(id=job_id, profile__user=user)
    job_result.is_opportunity = True
    job_result.save(update_fields=['is_opportunity'])
    return job_result

@transaction.atomic
def job_result_revert_from_opportunity(*, user: User, job_id: int) -> JobResult:
    """Removes a job result from saved opportunities."""
    job_result = JobResult.objects.get(id=job_id, profile__user=user)
    job_result.is_opportunity = False
    job_result.save(update_fields=['is_opportunity'])
    return job_result

@transaction.atomic
def job_result_note_create(*, user: User, job_id: int, content: str) -> JobResultNote:
    """
    Creates a new note for a given JobResult. 
    Verifies that the JobResult belongs to the requesting user.
    """
    job_result = JobResult.objects.get(id=job_id, profile__user=user)
    return JobResultNote.objects.create(
        job_result=job_result,
        content=content
    )
