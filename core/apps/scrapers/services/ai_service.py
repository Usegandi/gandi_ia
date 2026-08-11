import os
import json
import re
import logging
from django.conf import settings
from apps.scrapers.models import ScraperConfig

logger = logging.getLogger(__name__)

def load_prompt(name: str, **kwargs) -> str:
    """
    Loads an externalized prompt template from the prompts/ directory
    and formats it dynamically with kwargs.
    """
    # base_dir is the workspace directory: c:\Users\aguda\gandi\
    # since this file is at: c:\Users\aguda\gandi\core\apps\scrapers\services\ai_service.py
    # we need to go up 5 levels to reach the workspace folder, or use settings.BASE_DIR.parent
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))
    prompt_path = os.path.join(base_dir, 'prompts', f"{name}.md")
    
    logger.debug(f"[AI SERVICE] Attempting to load prompt '{name}' from base path: {prompt_path}")

    if not os.path.exists(prompt_path):
        # Fallback to check relative to settings.BASE_DIR if exists
        try:
            from django.conf import settings
            prompt_path = os.path.join(settings.BASE_DIR.parent, 'prompts', f"{name}.md")
            logger.debug(f"[AI SERVICE] Main path not found. Checking fallback path: {prompt_path}")
        except Exception as e:
            logger.debug(f"[AI SERVICE] Failed to import settings for fallback path check: {str(e)}")
            
    if not os.path.exists(prompt_path):
        raise FileNotFoundError(f"Prompt template {name}.md not found at path: {prompt_path}")
        
    with open(prompt_path, 'r', encoding='utf-8') as f:
        template = f.read()
        
    logger.debug(f"[AI SERVICE] Prompt '{name}' loaded successfully. Templating {len(kwargs)} variable keys.")
    # Standard replacement of template variables
    rendered = template
    for key, val in kwargs.items():
        placeholder = "{{" + f" {key} " + "}}"
        rendered = rendered.replace(placeholder, str(val))
        # Fallback for no spacing in curly brackets
        placeholder_no_space = "{{" + f"{key}" + "}}"
        rendered = rendered.replace(placeholder_no_space, str(val))
        
    logger.debug(f"[AI SERVICE] Prompt '{name}' template rendering complete. Size: {len(rendered)} chars.")
    return rendered


def build_lead_enrichment_text(
    *,
    title: str = "",
    company: str = "",
    location: str = "",
    description: str = "",
    source_url: str = "",
) -> str:
    """Builds a structured lead block for semantic enrichment."""
    sections = []
    if title.strip():
        sections.append(f"Título: {title.strip()}")
    if company.strip():
        sections.append(f"Empresa / publicador: {company.strip()}")
    if location.strip():
        sections.append(f"Ubicación reportada: {location.strip()}")
    if source_url.strip():
        sections.append(f"URL fuente: {source_url.strip()}")
    if description.strip():
        sections.append(f"Descripción / snippet:\n{description.strip()}")
    return "\n".join(sections) if sections else "Sin datos del lead disponibles."


def build_profile_skills_context(*, config: ScraperConfig) -> str:
    """Returns linked profile title and skills for AI prompts."""
    profile = getattr(config, "profile", None)
    if profile is None:
        return "No especificado"
    skills = list(profile.skills.values_list("name", flat=True)[:12])
    parts = [profile.title]
    if profile.description and profile.description.strip():
        parts.append(f"Descripción: {profile.description.strip()}")
    if skills:
        parts.append(f"Skills: {', '.join(skills)}")
        return " — ".join(parts)
    if len(parts) > 1:
        return " — ".join(parts)
    return f"{profile.title} — Sin skills registradas en el perfil"


def enrich_lead_semantics(
    *,
    config: ScraperConfig,
    title: str = "",
    company: str = "",
    location: str = "",
    description: str = "",
    source_url: str = "",
    opportunity_text: str | None = None,
    scraping_job=None,
) -> dict:
    """
    Calls the Gemini API to analyze the lead against ScraperConfig search preferences.
    """
    logger.debug(f"[AI SERVICE] Initiating lead semantics enrichment for Config ID: {config.id}")
    lead_text = opportunity_text if opportunity_text is not None else build_lead_enrichment_text(
        title=title,
        company=company,
        location=location,
        description=description,
        source_url=source_url,
    )
    api_key = os.getenv('GEMINI_API_KEY') or getattr(settings, 'GEMINI_API_KEY', None)
    if not api_key or api_key == 'your-gemini-key-here':
        logger.warning("[AI SERVICE] Gemini API key is not configured. Falling back to default heuristics.")
        fallback = {
            "rol_match_coefficient": 1.0 if not config.role else 0.5,
            "keyword_intent_density": 0.8,
            "detected_industry_affinity": 0.8,
            "justification_summary": "Heurística por defecto: API key no configurada."
        }
        logger.debug(f"[AI SERVICE] Fallback payload returned: {fallback}")
        return fallback

    prompt = load_prompt(
        'ai_enrichment',
        freelancer_role=config.role or "General Freelancer",
        keywords=config.keywords,
        location=config.location or "Cualquiera",
        industries=config.industries or "Cualquiera",
        company_area=config.company_area or "Cualquiera",
        profile_skills=build_profile_skills_context(config=config),
        target_entity_type=config.get_target_entity_type_display(),
        lead_title=title.strip() or "No especificado",
        lead_company=company.strip() or "No especificado",
        lead_location=location.strip() or "No especificada",
        lead_source_url=source_url.strip() or "No especificada",
        lead_description=description.strip() or "No especificada",
        opportunity_text=lead_text,
    )

    # Gemini endpoint using standard structured outputs configuration from settings
    
    # Request payload enforcing structured JSON outputs
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": prompt
                    }
                ]
            }
        ],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": {
                "type": "OBJECT",
                "properties": {
                    "rol_match_coefficient": {
                        "type": "NUMBER",
                        "description": "Discrete coefficient of role match: 1.0, 0.5 or 0.0"
                    },
                    "keyword_intent_density": {
                        "type": "NUMBER",
                        "description": "Relevance density score between 0.0 and 1.0"
                    },
                    "detected_industry_affinity": {
                        "type": "NUMBER",
                        "description": "Industry semantic affinity score between 0.0 and 1.0"
                    },
                    "justification_summary": {
                        "type": "STRING",
                        "description": "Short justification summary of match"
                    }
                },
                "required": ["rol_match_coefficient", "keyword_intent_density", "detected_industry_affinity", "justification_summary"]
            }
        }
    }

    logger.debug(f"[AI SERVICE] Calling Gemini Flash API endpoint at URL. Content length: {len(prompt)} chars.")
    try:
        from apps.scrapers.models import ExternalServiceCall
        from apps.scrapers.services.external_call_service import call_gemini_generate_content

        data = call_gemini_generate_content(
            user=config.user,
            operation=ExternalServiceCall.Operation.ENRICH_LEAD,
            payload=payload,
            timeout=10,
            scraping_job=scraping_job,
        )
        
        # Extract parsed output text from Gemini structure
        candidates = data.get('candidates', [])
        if candidates:
            content_parts = candidates[0].get('content', {}).get('parts', [])
            if content_parts:
                raw_json = content_parts[0].get('text', '').strip()
                logger.debug(f"[AI SERVICE] Raw JSON content from Gemini response: {raw_json}")
                result = json.loads(raw_json)
                logger.info("[AI SERVICE] Successfully received structured semantic enrichment from Gemini API.")
                return result
                
        raise ValueError("Unexpected response structure from Gemini API.")
        
    except Exception as e:
        logger.error(f"[AI SERVICE] Error executing Gemini AI semantic enrichment: {str(e)}")
        # Fallback values
        fallback_err = {
            "rol_match_coefficient": 1.0 if not config.role else 0.5,
            "keyword_intent_density": 0.5,
            "detected_industry_affinity": 0.5,
            "justification_summary": f"Error de llamada AI: {str(e)[:80]}."
        }
        logger.debug(f"[AI SERVICE] Error Fallback payload returned: {fallback_err}")
        return fallback_err


_INVALID_OPTIMIZER_PREFIXES = (
    "here is",
    "aquí está",
    "here's",
    "sure,",
    "claro,",
    "the optimized",
    "la consulta optimizada",
    "i cannot",
    "no puedo",
)


def normalize_optimized_query(raw: str) -> str:
    """Strips common LLM wrapping from optimizer output."""
    text = (raw or "").strip()
    if text.startswith("```"):
        text = text.strip("`").strip()
        if text.lower().startswith("text"):
            text = text[4:].strip()
        if "\n" in text:
            text = text.split("\n", 1)[0].strip()
    if len(text) >= 2 and text[0] == text[-1] and text[0] in "\"'":
        text = text[1:-1].strip()
    return text.strip()


def is_valid_optimized_query(query: str, *, config: ScraperConfig) -> bool:
    """Returns True when the optimizer output looks like a usable search query."""
    if not query or len(query) < 8 or len(query) > 800:
        return False
    if "```" in query or "Explanation:" in query or "Explicación:" in query:
        return False

    lower = query.lower()
    if any(lower.startswith(prefix) for prefix in _INVALID_OPTIMIZER_PREFIXES):
        return False

    terms = [t.strip().lower() for t in (config.keywords or "").split(",") if t.strip()]
    if config.role:
        terms.append(config.role.strip().lower())
    significant = [term for term in terms if len(term) >= 3]
    if significant and not any(term in lower for term in significant):
        return False

    return True


def build_fallback_search_query(*, config: ScraperConfig) -> str:
    """Builds a deterministic search string when optimizer output is unavailable."""
    parts = [p.strip() for p in (config.role, config.keywords, config.location) if p and p.strip()]
    if parts:
        return " ".join(parts)
    return (config.keywords or config.role or "").strip()


def resolve_optimized_search_query(*, raw: str, config: ScraperConfig) -> str:
    """Sanitizes optimizer output or falls back to config keywords."""
    fallback = build_fallback_search_query(config=config)
    query = normalize_optimized_query(raw)
    if is_valid_optimized_query(query, config=config):
        return query
    logger.warning(
        "[AI SERVICE] Invalid optimizer output, using fallback query. Raw snippet: %r",
        (raw or "")[:160],
    )
    return fallback


def get_queries_to_search() -> int:
    """Returns how many distinct search queries to generate per job."""
    from apps.platform.selectors import platform_config_get
    from apps.platform.utils import resolve_scraper_defaults

    defaults = resolve_scraper_defaults(platform_config_get().scraper_defaults)
    return max(1, min(10, int(defaults.get("queries_to_search", 1))))


def parse_optimized_queries(*, raw: str, config: ScraperConfig, count: int) -> list[str]:
    """Parses optimizer output into up to `count` distinct validated queries."""
    count = max(1, count)
    candidates: list[str] = []
    for line in (raw or "").splitlines():
        line = line.strip()
        if not line:
            continue
        line = re.sub(r"^\d+\.\s*", "", line)
        line = re.sub(r"^[-*]\s*", "", line).strip()
        if line:
            candidates.append(line)

    if not candidates and (raw or "").strip():
        candidates = [(raw or "").strip()]

    queries: list[str] = []
    for candidate in candidates:
        query = resolve_optimized_search_query(raw=candidate, config=config)
        if query and query not in queries:
            queries.append(query)
        if len(queries) >= count:
            break

    if not queries:
        queries = [build_fallback_search_query(config=config)]
    return queries[:count]


def optimize_search_queries(*, config: ScraperConfig, scraping_job=None) -> list[str]:
    """
    Calls Gemini 2.5 Flash to optimize search queries based on the ScraperConfig.
    Returns a list of optimized query strings.
    """
    queries_count = get_queries_to_search()
    fallback = [build_fallback_search_query(config=config)]
    logger.debug(f"[AI SERVICE] Optimizing {queries_count} search queries for Config ID: {config.id}")
    api_key = os.getenv('GEMINI_API_KEY') or getattr(settings, 'GEMINI_API_KEY', None)
    if not api_key or api_key == 'your-gemini-key-here':
        logger.warning("[AI SERVICE] Gemini API key is not configured. Using fallback search query.")
        return fallback[:queries_count] if queries_count == 1 else fallback

    # Map search type to string source
    source_map = {
        ScraperConfig.SearchType.LOCAL: "google_maps",
        ScraperConfig.SearchType.LINKEDIN_COMPANIES: "linkedin_companies",
        ScraperConfig.SearchType.LINKEDIN_POSTS: "linkedin_posts",
        ScraperConfig.SearchType.WEB: "web",
    }
    source = source_map.get(config.search_type, "web")

    try:
        prompt = load_prompt(
            'query_optimization',
            role=config.role or "Freelancer",
            keywords=config.keywords,
            location=config.location or "Remoto",
            industries=config.industries or "Cualquiera",
            company_area=config.company_area or "Cualquiera",
            language=config.language or "es",
            profile_skills=build_profile_skills_context(config=config),
            target_entity_type=config.get_target_entity_type_display(),
            source=source,
            queries_count=queries_count,
        )
    except Exception as e:
        logger.error(f"[AI SERVICE] Error loading query_optimization prompt: {str(e)}")
        return fallback

    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": prompt
                    }
                ]
            }
        ]
    }

    try:
        from apps.scrapers.models import ExternalServiceCall
        from apps.scrapers.services.external_call_service import call_gemini_generate_content

        data = call_gemini_generate_content(
            user=config.user,
            operation=ExternalServiceCall.Operation.OPTIMIZE_QUERY,
            payload=payload,
            timeout=12,
            scraping_job=scraping_job,
        )
        
        candidates = data.get('candidates', [])
        if candidates:
            content_parts = candidates[0].get('content', {}).get('parts', [])
            if content_parts:
                raw_query = content_parts[0].get('text', '').strip()
                queries = parse_optimized_queries(raw=raw_query, config=config, count=queries_count)
                logger.info(
                    "[AI SERVICE] Successfully optimized %s search queries with Gemini.",
                    len(queries),
                )
                return queries

        raise ValueError("Invalid response structure from Gemini API.")

    except Exception as e:
        logger.error(f"[AI SERVICE] Error executing Gemini AI query optimization: {str(e)}")
        return fallback


def enrich_leads_batch(
    *,
    config: ScraperConfig,
    leads: list[dict],
    scraping_job=None,
) -> list[dict]:
    """
    Calls the Gemini API to analyze a list of leads in a single batch request
    against ScraperConfig search preferences.
    """
    if not leads:
        return []

    logger.debug(f"[AI SERVICE] Initiating batch lead semantics enrichment for Config ID: {config.id} with {len(leads)} leads.")
    
    api_key = os.getenv('GEMINI_API_KEY') or getattr(settings, 'GEMINI_API_KEY', None)
    if not api_key or api_key == 'your-gemini-key-here':
        logger.warning("[AI SERVICE] Gemini API key is not configured. Falling back to default heuristics for batch.")
        results = []
        for idx, lead in enumerate(leads):
            results.append({
                "lead_idx": str(idx),
                "rol_match_coefficient": 1.0 if not config.role else 0.5,
                "keyword_intent_density": 0.8,
                "detected_industry_affinity": 0.8,
                "justification_summary": "Heurística por defecto (lote): API key no configurada."
            })
        return results

    # Construct the leads text block
    leads_list_str = []
    for idx, lead in enumerate(leads):
        title = lead.get('title') or lead.get('name') or 'N/A'
        company = lead.get('company') or ''
        location = lead.get('location') or ''
        description = lead.get('description') or lead.get('snippet') or ''
        source_url = lead.get('url') or lead.get('website') or lead.get('source_url') or ''
        
        lead_block = f"""--- LEAD INDEX: {idx} ---
- Título: {title}
- Empresa: {company}
- Ubicación: {location}
- URL: {source_url}
- Descripción: {description}
"""
        leads_list_str.append(lead_block)
        
    leads_list_consolidated = "\n".join(leads_list_str)

    prompt = load_prompt(
        'ai_enrichment_batch',
        freelancer_role=config.role or "General Freelancer",
        keywords=config.keywords,
        location=config.location or "Cualquiera",
        industries=config.industries or "Cualquiera",
        company_area=config.company_area or "Cualquiera",
        profile_skills=build_profile_skills_context(config=config),
        target_entity_type=config.get_target_entity_type_display(),
        leads_list=leads_list_consolidated,
    )

    # Response schema for JSON Array of objects
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": prompt
                    }
                ]
            }
        ],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": {
                "type": "ARRAY",
                "items": {
                    "type": "OBJECT",
                    "properties": {
                        "lead_idx": {
                            "type": "STRING",
                            "description": "The exact index corresponding to the lead block (e.g. '0', '1', etc.)"
                        },
                        "rol_match_coefficient": {
                            "type": "NUMBER",
                            "description": "Discrete coefficient of role match: 1.0, 0.5 or 0.0"
                        },
                        "keyword_intent_density": {
                            "type": "NUMBER",
                            "description": "Relevance density score between 0.0 and 1.0"
                        },
                        "detected_industry_affinity": {
                            "type": "NUMBER",
                            "description": "Industry semantic affinity score between 0.0 and 1.0"
                        },
                        "justification_summary": {
                            "type": "STRING",
                            "description": "Short justification summary of match"
                        }
                    },
                    "required": ["lead_idx", "rol_match_coefficient", "keyword_intent_density", "detected_industry_affinity", "justification_summary"]
                }
            }
        }
    }

    logger.debug(f"[AI SERVICE] Calling Gemini Flash API endpoint at URL in BATCH. Content length: {len(prompt)} chars.")
    try:
        from apps.scrapers.models import ExternalServiceCall
        from apps.scrapers.services.external_call_service import call_gemini_generate_content

        data = call_gemini_generate_content(
            user=config.user,
            operation=ExternalServiceCall.Operation.ENRICH_LEAD,
            payload=payload,
            timeout=25,
            scraping_job=scraping_job,
        )
        
        candidates = data.get('candidates', [])
        if candidates:
            content_parts = candidates[0].get('content', {}).get('parts', [])
            if content_parts:
                raw_json = content_parts[0].get('text', '').strip()
                logger.debug(f"[AI SERVICE] Raw JSON content from Gemini batch response: {raw_json}")
                results = json.loads(raw_json)
                if isinstance(results, dict):
                    if "lead_idx" not in results:
                        results["lead_idx"] = "0"
                    results = [results]
                logger.info("[AI SERVICE] Successfully received structured semantic enrichment in BATCH from Gemini API.")
                return results
                
        raise ValueError("Unexpected response structure from Gemini API.")
        
    except Exception as e:
        logger.error(f"[AI SERVICE] Error executing Gemini AI batch semantic enrichment: {str(e)}")
        # Fallback values for the whole batch
        fallback_results = []
        for idx, lead in enumerate(leads):
            fallback_results.append({
                "lead_idx": str(idx),
                "rol_match_coefficient": 1.0 if not config.role else 0.5,
                "keyword_intent_density": 0.5,
                "detected_industry_affinity": 0.5,
                "justification_summary": f"Error de llamada AI (lote): {str(e)[:80]}."
            })
        return fallback_results


