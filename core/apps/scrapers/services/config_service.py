from django.db import transaction
from django.core.exceptions import ValidationError
from apps.scrapers.models import ScraperConfig
from apps.profiles.models import ProfessionalProfile
from django.contrib.auth import get_user_model

User = get_user_model()

@transaction.atomic
def scraper_config_create(
    *,
    user: User,
    profile_id: int,
    name: str,
    keywords: str,
    location: str = "",
    industries: str = "",
    company_area: str = "",
    language: str = "",
    search_type: str = ScraperConfig.SearchType.WEB,
    role: str = "",
    match_level: int = 90,
    min_match_score: float = 55.0,
    limit: int = 25,
    is_draft: bool = False,
) -> ScraperConfig:
    try:
        profile = ProfessionalProfile.objects.get(id=profile_id, user=user)
    except ProfessionalProfile.DoesNotExist:
        raise ValidationError("El perfil profesional seleccionado no existe o no pertenece a este usuario.")

    config = ScraperConfig(
        user=user,
        profile=profile,
        name=name,
        keywords=keywords,
        location=location,
        industries=industries,
        company_area=company_area,
        language=language,
        search_type=search_type,
        role=role,
        match_level=match_level,
        min_match_score=min_match_score,
        limit=limit,
        is_draft=is_draft,
    )
    
    config.full_clean()
    config.save()
    
    return config

@transaction.atomic
def scraper_config_update(
    *,
    config: ScraperConfig,
    profile_id: int = None,
    name: str = None,
    keywords: str = None,
    location: str = None,
    industries: str = None,
    company_area: str = None,
    language: str = None,
    search_type: str = None,
    is_active: bool = None,
    role: str = None,
    match_level: int = None,
    min_match_score: float = None,
    limit: int = None
) -> ScraperConfig:
    """
    Refactor: Instead of updating in place, we deactivate the old config 
    and create a new one to preserve result history and allow accumulation.
    """
    # 1. Deactivate and archive old config
    config.is_active = False
    config.is_archived = True
    config.save()

    # 2. Get profile if changed
    profile = config.profile
    if profile_id:
        try:
            profile = ProfessionalProfile.objects.get(id=profile_id, user=config.user)
        except ProfessionalProfile.DoesNotExist:
            raise ValidationError("El perfil profesional seleccionado no existe o no pertenece a este usuario.")

    # 3. Create new config with updated values (or existing if not provided)
    new_config = ScraperConfig(
        user=config.user,
        profile=profile,
        name=name if name is not None else config.name,
        keywords=keywords if keywords is not None else config.keywords,
        location=location if location is not None else (config.location or ""),
        industries=industries if industries is not None else (config.industries or ""),
        company_area=company_area if company_area is not None else (config.company_area or ""),
        language=language if language is not None else (config.language or ""),
        search_type=search_type if search_type is not None else config.search_type,
        is_active=is_active if is_active is not None else True,
        role=role if role is not None else config.role,
        match_level=match_level if match_level is not None else config.match_level,
        min_match_score=min_match_score if min_match_score is not None else config.min_match_score,
        limit=limit if limit is not None else config.limit,
        is_draft=False,
    )
    
    new_config.full_clean()
    new_config.save()
    
    return new_config


@transaction.atomic
def scraper_config_delete(*, config: ScraperConfig):
    config.delete()
