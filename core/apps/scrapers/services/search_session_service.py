import logging
from django.core.exceptions import ValidationError
from django.db import transaction

from apps.profiles.models import ProfessionalProfile
from apps.scrapers.constants import CONFIG_FIELD_NAMES, ENABLED_SEARCH_TYPES
from apps.scrapers.models import ScraperConfig
from apps.scrapers.models.chat_models import ScraperChatSession

logger = logging.getLogger(__name__)


def config_to_dict(*, config: ScraperConfig) -> dict:
    """Serializes a ScraperConfig into a plain dict for chat/session sync."""
    return {
        'id': config.id,
        'profile_id': config.profile_id,
        'profile_title': config.profile.title,
        'name': config.name,
        'keywords': config.keywords,
        'location': config.location or '',
        'industries': config.industries or '',
        'company_area': config.company_area or '',
        'company_size': config.company_size or 'ALL',
        'language': config.language or 'es',
        'role': config.role or '',
        'match_level': config.match_level,
        'min_match_score': config.min_match_score,
        'search_type': config.search_type,
        'target_entity_type': config.target_entity_type,
        'limit': config.limit,
        'is_draft': config.is_draft,
    }


def serialize_session_messages(*, session: ScraperChatSession) -> list[dict]:
    """Serializes chat messages for session and chat API responses."""
    return [
        {
            'id': msg.id,
            'sender': msg.sender,
            'content': msg.content,
            'extracted_config': msg.extracted_config,
            'created_at': msg.created_at,
        }
        for msg in session.messages.all().order_by('created_at')
    ]


def _normalize_search_type(value: str | None) -> str:
    if value in ENABLED_SEARCH_TYPES:
        return value
    return ScraperConfig.SearchType.WEB


PROFILE_REQUIRED_ERROR = (
    "Necesitás crear al menos un rol profesional antes de iniciar una búsqueda."
)


def _resolve_profile(*, user, profile_id: int | None = None) -> ProfessionalProfile:
    """Returns the user's profile for a search session; never auto-creates one."""
    if profile_id:
        try:
            return ProfessionalProfile.objects.get(id=profile_id, user=user)
        except ProfessionalProfile.DoesNotExist:
            raise ValidationError("El perfil profesional seleccionado no existe o no pertenece a este usuario.")

    profile = ProfessionalProfile.objects.filter(user=user).order_by('id').first()
    if not profile:
        raise ValidationError(PROFILE_REQUIRED_ERROR)
    return profile


@transaction.atomic
def create_search_session(*, user, profile_id: int | None = None) -> ScraperChatSession:
    """Creates or reuses the latest active search session for the user."""
    existing = (
        ScraperChatSession.objects.select_related('config', 'config__profile')
        .filter(user=user, config__is_archived=False)
        .order_by('-updated_at')
        .first()
    )
    if existing:
        logger.info(f"[SEARCH SESSION] Reusing draft session {existing.id} for user {user.username}")
        from apps.scrapers.services.chat import ensure_opening_message

        ensure_opening_message(session=existing)
        return existing

    profile = _resolve_profile(user=user, profile_id=profile_id)

    from apps.platform.selectors import platform_config_get
    from apps.platform.utils import resolve_scraper_defaults

    platform = platform_config_get()
    defaults = resolve_scraper_defaults(platform.scraper_defaults)

    config = ScraperConfig.objects.create(
        user=user,
        profile=profile,
        name=defaults["name"],
        keywords="",
        language=defaults["language"],
        match_level=defaults["match_level"],
        min_match_score=defaults["min_match_score"],
        limit=defaults["limit"],
        search_type=_normalize_search_type(defaults["search_type"]),
        is_draft=True,
        is_active=True,
    )
    session = ScraperChatSession.objects.create(
        user=user,
        config=config,
        final_config=config_to_dict(config=config),
    )
    logger.info(f"[SEARCH SESSION] Created session {session.id} with draft config {config.id}")
    from apps.scrapers.services.chat import ensure_opening_message

    ensure_opening_message(session=session)
    return session


@transaction.atomic
def reset_search_session(*, user, profile_id: int | None = None) -> int:
    """Archives active draft configs without creating a replacement session."""
    _ = profile_id
    archived = ScraperConfig.objects.filter(
        user=user,
        is_archived=False,
    ).update(is_archived=True)
    if archived:
        logger.info(f"[SEARCH SESSION] Archived {archived} draft config(s) for user {user.username}")
    return archived


@transaction.atomic
def apply_config_data(
    *,
    config: ScraperConfig,
    data: dict,
    session: ScraperChatSession | None = None,
    is_complete: bool | None = None,
) -> ScraperConfig:
    """Applies partial config data to ScraperConfig and optionally syncs the chat session."""
    if 'profile_id' in data and data['profile_id']:
        try:
            profile = ProfessionalProfile.objects.get(id=data['profile_id'], user=config.user)
            config.profile = profile
        except ProfessionalProfile.DoesNotExist:
            raise ValidationError("El perfil profesional seleccionado no existe o no pertenece a este usuario.")

    for field in CONFIG_FIELD_NAMES:
        if field not in data:
            continue
        value = data[field]
        if value is None or value == '':
            continue
        if field == 'search_type':
            value = _normalize_search_type(value)
        setattr(config, field, value)

    config.full_clean()
    config.save()

    if session is not None:
        session.final_config = config_to_dict(config=config)
        if is_complete is None:
            from apps.scrapers.services.chat import is_search_config_ready
            is_complete = is_search_config_ready(session.final_config)
        session.is_complete = is_complete
        session.save(update_fields=['final_config', 'is_complete', 'updated_at'])

    return config


def get_search_session(*, user, session_id: int) -> ScraperChatSession:
    try:
        session = ScraperChatSession.objects.select_related('config', 'config__profile').get(
            id=session_id,
            user=user,
        )
    except ScraperChatSession.DoesNotExist:
        raise ValidationError("La sesión de búsqueda no existe o no pertenece a este usuario.")

    from apps.scrapers.services.chat import ensure_opening_message

    ensure_opening_message(session=session)
    return session
