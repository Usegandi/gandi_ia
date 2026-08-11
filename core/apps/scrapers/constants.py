from apps.scrapers.models import ScraperConfig

ENABLED_SEARCH_TYPES = frozenset({ScraperConfig.SearchType.WEB})

CONFIG_FIELD_NAMES = (
    'name',
    'keywords',
    'location',
    'industries',
    'company_area',
    'company_size',
    'language',
    'role',
    'match_level',
    'min_match_score',
    'search_type',
    'target_entity_type',
    'limit',
)
