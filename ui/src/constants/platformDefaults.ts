/** Client-side fallbacks when the platform API is unavailable. */

export const PLATFORM_FALLBACK = {
  site_name: "GANDI",
  assistant_name: "Gandi",
  site_tagline: "Tu agente de IA para freelancers",
  logo_url: null as string | null,
  chat_opening_message:
    "¡Hola! Soy Gandi, Contame un poco qué estás buscando, personas, empleos, empresas o proyectos?",
  scraper_defaults: {
    name: "Nueva búsqueda",
    search_type: "WEB",
    language: "es",
    match_level: 90,
    min_match_score: 55,
    limit: 25,
    queries_to_search: 1,
    default_profile_title: "Freelancer",
  },
  default_user_credits: 100,
  plan_credits: {
    free: 10,
    launchpad: 75,
    professional: 250,
    agency: 500,
  },
  pagination: {
    job_results_page_size: 20 as number,
    opportunities_page_size: 20 as number,
    scraping_job_results_page_size: 10 as number,
  },
  gemini_settings: {
    retry_max_on_timeout: 2 as number,
    retry_max_on_503: 3 as number,
    retry_delay_seconds: 2 as number,
  },
  ui_texts: {
    meta: {
      title: "{site_name} - Tu agente de IA para freelancers",
      description:
        "{site_name} automatiza tu prospección freelance con inteligencia artificial.",
    },
    dashboard: {
      greeting_subtitle: "Este es el pulso de tus búsquedas autónomas hoy.",
      new_search_button: "NUEVA BÚSQUEDA",
      insight_title: "{site_name} Insight",
      insight_body:
        "El Asistente Inteligente de {site_name} te conecta con oportunidades alineadas con tu perfil.",
      insight_no_profiles: "Completá tu primer rol para mejorar el matching.",
      insight_has_profiles: "Seguí afinando tus roles para mejores resultados.",
      load_role_button: "CARGAR MI ROL",
      fallback_user_name: "Usuario",
    },
    scrapers: {
      page_title: "Buscar trabajos freelance",
      page_subtitle:
        "Conversa con el asistente o completa el formulario. {assistant_name} buscará en Google y analizará cada resultado para vos.",
      chat_avatar_letter: "G",
      chat_placeholder: "Escribí tu mensaje...",
      chat_header: "Asistente de búsqueda",
      new_search_button: "Nueva búsqueda",
      new_search_confirm_title: "¿Iniciar nueva búsqueda?",
      new_search_confirm_body:
        "Se archivará la búsqueda actual y empezarás una nueva conversación.",
      new_search_confirm_confirm: "Sí, nueva búsqueda",
      new_search_confirm_cancel: "Cancelar",
      session_init_error:
        "No se pudo iniciar la sesión de búsqueda. Recargá la página o intentá de nuevo.",
      session_reset_error: "No se pudo iniciar una búsqueda nueva. Intentá de nuevo.",
      execute_wait: "Espera a que se cree la sesión de búsqueda.",
      execute_incomplete:
        "Completá rol, ubicación y al menos dos palabras clave para ejecutar.",
      execute_error: "Error al ejecutar la búsqueda.",
    },
    auth: {
      login_title: "Ingresa a {site_name}",
      register_title: "Creá tu cuenta en {site_name}",
      register_welcome: "¡Bienvenido! Crea tu cuenta",
      recover_title: "Recuperá tu contraseña",
      logo_alt: "Logo {site_name}",
    },
    sidebar: {
      logout: "Cerrar Sesión",
    },
  },
} as const;

export interface PlatformConfigData {
  site_name: string;
  assistant_name: string;
  site_tagline: string;
  logo_url: string | null;
  chat_opening_message: string;
  scraper_defaults: {
    name: string;
    search_type: string;
    language: string;
    match_level: number;
    min_match_score: number;
    limit: number;
    queries_to_search: number;
    default_profile_title: string;
  };
  default_user_credits: number;
  plan_credits: {
    free: number;
    launchpad: number;
    professional: number;
    agency: number;
  };
  pagination: {
    job_results_page_size: number;
    opportunities_page_size: number;
    scraping_job_results_page_size: number;
  };
  ui_texts: {
    meta: Record<string, string>;
    dashboard: Record<string, string>;
    scrapers: Record<string, string>;
    auth: Record<string, string>;
    sidebar: Record<string, string>;
  };
}

export function formatPlatformText(
  text: string,
  siteName: string,
  assistantName: string
): string {
  return text
    .replace(/\{site_name\}/g, siteName)
    .replace(/\{assistant_name\}/g, assistantName);
}

export function resolvePlatformConfig(raw: Partial<PlatformConfigData>): PlatformConfigData {
  const siteName = raw.site_name || PLATFORM_FALLBACK.site_name;
  const assistantName = raw.assistant_name || PLATFORM_FALLBACK.assistant_name;
  const uiTexts = { ...PLATFORM_FALLBACK.ui_texts, ...(raw.ui_texts ?? {}) };

  const resolveSection = <T extends Record<string, string>>(section: T): T => {
    const resolved = {} as T;
    for (const [key, value] of Object.entries(section)) {
      (resolved as Record<string, string>)[key] = formatPlatformText(
        value,
        siteName,
        assistantName
      );
    }
    return resolved;
  };

  return {
    site_name: siteName,
    assistant_name: assistantName,
    site_tagline: formatPlatformText(
      raw.site_tagline || PLATFORM_FALLBACK.site_tagline,
      siteName,
      assistantName
    ),
    logo_url: raw.logo_url ?? PLATFORM_FALLBACK.logo_url,
    chat_opening_message: formatPlatformText(
      raw.chat_opening_message || PLATFORM_FALLBACK.chat_opening_message,
      siteName,
      assistantName
    ),
    scraper_defaults: {
      ...PLATFORM_FALLBACK.scraper_defaults,
      ...(raw.scraper_defaults ?? {}),
    },
    default_user_credits:
      raw.default_user_credits ??
      raw.plan_credits?.free ??
      PLATFORM_FALLBACK.plan_credits.free,
    plan_credits: {
      ...PLATFORM_FALLBACK.plan_credits,
      ...(raw.plan_credits ?? {}),
    },
    pagination: {
      ...PLATFORM_FALLBACK.pagination,
      ...(raw.pagination ?? {}),
    },
    ui_texts: {
      meta: resolveSection({ ...PLATFORM_FALLBACK.ui_texts.meta, ...uiTexts.meta }),
      dashboard: resolveSection({
        ...PLATFORM_FALLBACK.ui_texts.dashboard,
        ...uiTexts.dashboard,
      }),
      scrapers: resolveSection({
        ...PLATFORM_FALLBACK.ui_texts.scrapers,
        ...uiTexts.scrapers,
      }),
      auth: resolveSection({ ...PLATFORM_FALLBACK.ui_texts.auth, ...uiTexts.auth }),
      sidebar: resolveSection({ ...PLATFORM_FALLBACK.ui_texts.sidebar, ...uiTexts.sidebar }),
    },
  };
}
