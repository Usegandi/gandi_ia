from typing import Iterable, List, Optional
from apps.profiles.models import ProfessionalProfile, JobResult, Skill, JobResultNote
from apps.portfolio.models import PortfolioProject
from apps.scrapers.models import ScrapingJob
from django.contrib.auth import get_user_model
from django.db.models import Count, Q

User = get_user_model()

JOB_RESULT_ORDERING = {
    "-match_score": ("-match_score", "-created_at"),
    "match_score": ("match_score", "-created_at"),
    "-created_at": ("-created_at",),
    "created_at": ("created_at",),
}


def profile_list(*, user: User) -> Iterable[ProfessionalProfile]:
    """
    Returns all professional profiles for a user with skills pre-fetched.
    """
    return ProfessionalProfile.objects.filter(user=user).prefetch_related('skills').order_by('-created_at')

def profile_get_by_id(*, user: User, profile_id: int) -> ProfessionalProfile:
    """
    Returns a professional profile by ID for a specific user.
    """
    return ProfessionalProfile.objects.prefetch_related('skills').get(user=user, id=profile_id)

CONTACT_FIELD_Q = {
    "phone": ~Q(contact_phone=""),
    "email": ~Q(contact_email=""),
    "website": ~Q(contact_website=""),
}


def user_job_results_get(
    *,
    user: User,
    profile_id: Optional[int] = None,
    config_id: Optional[int] = None,
    is_opportunity: Optional[bool] = None,
    q: Optional[str] = None,
    min_match: Optional[float] = None,
    has_contact: Optional[bool] = None,
    contact_fields: Optional[List[str]] = None,
    is_saved: Optional[bool] = None,
    ordering: str = "-match_score",
) -> List[JobResult]:
    """Returns job results for a user with optional filters."""
    filters = Q(profile__user=user)
    if profile_id:
        filters &= Q(profile_id=profile_id)
    if config_id:
        filters &= Q(scraper_config_id=config_id)
    if is_opportunity is not None:
        filters &= Q(is_opportunity=is_opportunity)
    if q:
        term = q.strip()
        if term:
            filters &= (
                Q(title__icontains=term)
                | Q(company__icontains=term)
                | Q(location__icontains=term)
                | Q(description__icontains=term)
            )
    if min_match is not None:
        filters &= Q(match_score__gte=min_match)
    if has_contact and not contact_fields:
        filters &= (
            CONTACT_FIELD_Q["phone"]
            | CONTACT_FIELD_Q["email"]
            | CONTACT_FIELD_Q["website"]
        )
    elif contact_fields:
        for field in contact_fields:
            field_q = CONTACT_FIELD_Q.get(field)
            if field_q is not None:
                filters &= field_q
    if is_saved is not None:
        filters &= Q(is_saved=is_saved)

    order_fields = JOB_RESULT_ORDERING.get(ordering, JOB_RESULT_ORDERING["-match_score"])
    return JobResult.objects.filter(filters).order_by(*order_fields)

def profile_dashboard_stats_get(*, user: User) -> dict:
    """Returns combined stats for the user dashboard."""
    jobs_qs = ScrapingJob.objects.filter(config__user=user)
    searches_count = jobs_qs.count()
    active_searches = jobs_qs.filter(
        status__in=[ScrapingJob.Status.PENDING, ScrapingJob.Status.RUNNING]
    ).count()
    results_count = JobResult.objects.filter(profile__user=user).count()
    opportunities_count = JobResult.objects.filter(
        profile__user=user,
        is_opportunity=True,
    ).count()
    projects_count = PortfolioProject.objects.filter(user=user).count()

    return {
        "searches_count": searches_count,
        "active_searches": active_searches,
        "results_count": results_count,
        "opportunities_count": opportunities_count,
        "projects_count": projects_count,
    }

def job_result_notes_get(*, user: User, job_id: int) -> Iterable[JobResultNote]:
    """
    Returns all notes for a specific job result belonging to the user.
    """
    return JobResultNote.objects.filter(job_result_id=job_id, job_result__profile__user=user)
