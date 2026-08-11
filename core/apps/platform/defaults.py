"""Default platform configuration values used as fallbacks and seed data."""

DEFAULT_CHAT_OPENING_MESSAGE = (
    "¡Hola! Soy {assistant_name}, Contame un poco qué estás buscando, "
    "personas, empleos, empresas o proyectos?"
)

DEFAULT_SCRAPER_DEFAULTS = {
    "name": "Nueva búsqueda",
    "search_type": "WEB",
    "language": "es",
    "match_level": 70,
    "min_match_score": 55,
    "limit": 25,
    "queries_to_search": 1,
    "default_profile_title": "Freelancer",
}

DEFAULT_UI_TEXTS = {
    "meta": {
        "title": "{site_name} - Tu agente de IA para freelancers",
        "description": (
            "{site_name} automatiza tu prospección freelance con inteligencia artificial."
        ),
    },
    "dashboard": {
        "greeting_subtitle": "Este es el pulso de tus búsquedas autónomas hoy.",
        "new_search_button": "NUEVA BÚSQUEDA",
        "insight_title": "{site_name} Insight",
        "insight_body": (
            "El Asistente Inteligente de {site_name} te conecta con oportunidades "
            "alineadas con tu perfil."
        ),
        "insight_no_profiles": "Completá tu primer rol para mejorar el matching.",
        "insight_has_profiles": "Seguí afinando tus roles para mejores resultados.",
        "load_role_button": "CARGAR MI ROL",
        "fallback_user_name": "Usuario",
    },
    "scrapers": {
        "page_title": "Buscar trabajos freelance",
        "page_subtitle": (
            "Conversa con el asistente o completa el formulario. {assistant_name} buscará "
            "en Google y analizará cada resultado para vos."
        ),
        "chat_avatar_letter": "G",
        "chat_placeholder": "Escribí tu mensaje...",
        "chat_header": "Asistente de búsqueda",
        "new_search_button": "Nueva búsqueda",
        "new_search_confirm_title": "¿Iniciar nueva búsqueda?",
        "new_search_confirm_body": (
            "Se archivará la búsqueda actual y empezarás una nueva conversación."
        ),
        "new_search_confirm_confirm": "Sí, nueva búsqueda",
        "new_search_confirm_cancel": "Cancelar",
        "session_init_error": (
            "No se pudo iniciar la sesión de búsqueda. Recargá la página o intentá de nuevo."
        ),
        "session_reset_error": "No se pudo iniciar una búsqueda nueva. Intentá de nuevo.",
        "execute_wait": "Espera a que se cree la sesión de búsqueda.",
        "execute_incomplete": (
            "Completá rol, ubicación y al menos dos palabras clave para ejecutar."
        ),
        "execute_error": "Error al ejecutar la búsqueda.",
    },
    "auth": {
        "login_title": "Ingresa a {site_name}",
        "register_title": "Creá tu cuenta en {site_name}",
        "register_welcome": "¡Bienvenido! Crea tu cuenta",
        "recover_title": "Recuperá tu contraseña",
        "logo_alt": "Logo {site_name}",
    },
    "sidebar": {
        "logout": "Cerrar Sesión",
    },
}

DEFAULT_SITE_NAME = "GANDI"
DEFAULT_ASSISTANT_NAME = "Gandi"
DEFAULT_SITE_TAGLINE = "Tu agente de IA para freelancers"
DEFAULT_USER_CREDITS = 100

DEFAULT_PLAN_CREDITS = {
    "free": 10,
    "launchpad": 75,
    "professional": 250,
    "agency": 500,
}

DEFAULT_PAGINATION = {
    "job_results_page_size": 20,
    "opportunities_page_size": 20,
    "scraping_job_results_page_size": 10,
}

DEFAULT_GEMINI_SETTINGS = {
    "retry_max_on_timeout": 2,
    "retry_max_on_503": 3,
    "retry_delay_seconds": 2,
}

PAGINATION_KEYS = tuple(DEFAULT_PAGINATION.keys())
PLAN_CREDIT_KEYS = tuple(DEFAULT_PLAN_CREDITS.keys())
GEMINI_SETTINGS_KEYS = tuple(DEFAULT_GEMINI_SETTINGS.keys())
