import os
import json
import logging
from django.conf import settings
from apps.scrapers.services.ai_service import load_prompt, build_profile_skills_context
from apps.scrapers.models.chat_models import ScraperChatSession, ScraperChatMessage
from apps.scrapers.services.search_session_service import (
    create_search_session,
    get_search_session,
    apply_config_data,
    config_to_dict,
    serialize_session_messages,
)

logger = logging.getLogger(__name__)


def build_profile_context(*, session: ScraperChatSession) -> str:
    """Builds a short profile summary for the chat prompt."""
    config = session.config
    if not config or not config.profile_id:
        return "Sin perfil profesional vinculado."
    return f"- {build_profile_skills_context(config=config)}"


def build_opening_message(*, session: ScraperChatSession) -> str:
    """Returns the welcome message for new chat sessions from platform config."""
    from apps.platform.selectors import platform_config_public_dict
    _ = session
    return platform_config_public_dict()["chat_opening_message"]


def _is_stale_opening_message(content: str, *, opening: str) -> bool:
    """Detects legacy welcome messages that should be replaced."""
    normalized = content.strip()
    if normalized == opening:
        return False
    stale_markers = (
        "asistente de búsqueda en gandi",
        "perfil activo es",
        "para empezar:",
        "**",
    )
    lower = normalized.lower()
    return any(marker in lower for marker in stale_markers)


def ensure_opening_message(*, session: ScraperChatSession) -> None:
    """Ensures the session has the current generic welcome message."""
    opening = build_opening_message(session=session)
    messages = list(session.messages.order_by('created_at'))

    if not messages:
        ScraperChatMessage.objects.create(
            session=session,
            sender=ScraperChatMessage.SenderType.ASSISTANT,
            content=opening,
            extracted_config=session.final_config,
        )
        return

    if session.messages.filter(sender=ScraperChatMessage.SenderType.USER).exists():
        return

    first = messages[0]
    if first.sender != ScraperChatMessage.SenderType.ASSISTANT:
        return

    if first.content != opening and _is_stale_opening_message(first.content, opening=opening):
        first.content = opening
        first.save(update_fields=['content'])


def is_search_config_ready(config: dict) -> bool:
    """Validates that the config has the minimum fields required to execute a search."""
    target_entity_type = config.get('target_entity_type') or 'JOBS'
    location = (config.get('location') or '').strip()
    industries = (config.get('industries') or '').strip()
    keywords = (config.get('keywords') or '').strip()
    keyword_terms = [k.strip() for k in keywords.split(',') if k.strip()]
    
    # All configurations require location, industries, and at least 2 keyword terms
    base_ok = bool(location and industries and len(keyword_terms) >= 2)
    if not base_ok:
        return False
        
    if target_entity_type == 'COMPANIES':
        return True
    elif target_entity_type == 'PEOPLE':
        role = (config.get('role') or '').strip()
        return bool(role)
    elif target_entity_type == 'PROJECTS':
        return bool(config.get('profile_id'))
    elif target_entity_type == 'JOBS':
        return bool(config.get('profile_id'))
    return True


class ScraperChatService:
    """Handles conversational scraper configuration with full DB persistence."""

    @staticmethod
    def _build_response(*, session: ScraperChatSession, reply: str, is_complete: bool) -> dict:
        config = session.config
        return {
            "session_id": session.id,
            "config_id": config.id if config else None,
            "reply": reply,
            "extracted_config": session.final_config,
            "config": config_to_dict(config=config) if config else session.final_config,
            "is_complete": is_complete,
            "messages": serialize_session_messages(session=session),
        }

    @staticmethod
    def process_chat_message(*, user, user_message: str, session_id: int = None) -> dict:
        logger.debug(f"[SCRAPER CHAT] Processing message for user {user.username}: {user_message[:50]}...")

        if session_id:
            session = get_search_session(user=user, session_id=session_id)
        else:
            session = create_search_session(user=user)

        previous_messages = session.messages.all().order_by('created_at')
        formatted_history = ""
        for msg in previous_messages:
            role = "Usuario" if msg.sender == ScraperChatMessage.SenderType.USER else "Asistente"
            formatted_history += f"{role}: {msg.content}\n"

        ScraperChatMessage.objects.create(
            session=session,
            sender=ScraperChatMessage.SenderType.USER,
            content=user_message,
            extracted_config=session.final_config,
        )

        current_config = json.dumps(
            config_to_dict(config=session.config) if session.config else session.final_config,
            ensure_ascii=False,
            indent=2,
        )
        try:
            prompt = load_prompt(
                "scraper_chat",
                chat_history=formatted_history or "(Sin mensajes previos en el historial.)",
                user_message=user_message,
                profile_context=build_profile_context(session=session),
                current_config=current_config,
            )
        except Exception as e:
            logger.error(f"[SCRAPER CHAT] Error loading prompt template: {str(e)}")
            prompt = (
                f"Perfil:\n{build_profile_context(session=session)}\n"
                f"Config actual:\n{current_config}\n"
                f"Conversación previa:\n{formatted_history}\n"
                f"Usuario: {user_message}\nExtrae los parámetros."
            )

        api_key = os.getenv("GEMINI_API_KEY") or getattr(settings, "GEMINI_API_KEY", None)
        if not api_key or api_key == "your-gemini-key-here":
            logger.warning("[SCRAPER CHAT] Gemini API key is not configured. Returning fallback response.")
            reply_text = (
                "Lo siento, la API key de Gemini no está configurada en el servidor. "
                "Puedes completar los parámetros manualmente en el panel derecho."
            )
            ScraperChatMessage.objects.create(
                session=session,
                sender=ScraperChatMessage.SenderType.ASSISTANT,
                content=reply_text,
                extracted_config=session.final_config,
            )
            return ScraperChatService._build_response(
                session=session,
                reply=reply_text,
                is_complete=session.is_complete,
            )

        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.75,
                "responseMimeType": "application/json",
                "responseSchema": {
                    "type": "OBJECT",
                    "properties": {
                        "assistant_response": {
                            "type": "STRING",
                            "description": (
                                "Mensaje en español, texto plano, breve y directo. "
                                "Nunca digas que iniciaste la búsqueda. "
                                "Si piden empezar o la config está lista: di que no podés iniciarla "
                                "desde el chat y que pulse Ejecutar abajo a la derecha."
                            ),
                        },
                        "extracted_config": {
                            "type": "OBJECT",
                            "description": "Estado completo de la configuración de búsqueda según la conversación.",
                            "properties": {
                                "name": {"type": "STRING", "description": "Nombre descriptivo de la búsqueda"},
                                "search_type": {
                                    "type": "STRING",
                                    "description": "Siempre WEB.",
                                },
                                "target_entity_type": {
                                    "type": "STRING",
                                    "description": "Tipo de entidad esperada de la búsqueda: PEOPLE (personas), COMPANIES (empresas), PROJECTS (proyectos), JOBS (oportunidades de empleo/empleos), OTHER (otros).",
                                    "enum": ["PEOPLE", "COMPANIES", "PROJECTS", "JOBS", "OTHER"],
                                },
                                "keywords": {
                                    "type": "STRING",
                                    "description": "Palabras clave inferidas, separadas por comas (stack, sinónimos del rol, términos técnicos)",
                                },
                                "location": {
                                    "type": "STRING",
                                    "description": "Ubicación o modalidad: ciudad, país, Remoto, Híbrido, etc.",
                                },
                                "industries": {"type": "STRING", "description": "Sectores o tipos de empresa"},
                                "company_size": {
                                    "type": "STRING",
                                    "description": "Tamaño de la empresa: LARGE (grandes compañías), PYMES (pymes), LOCAL (negocios locales), ALL (todas).",
                                    "enum": ["LARGE", "PYMES", "LOCAL", "ALL"]
                                },
                                "company_area": {"type": "STRING", "description": "Área del cliente"},
                                "language": {"type": "STRING", "description": "Idioma de ofertas: es, en, etc."},
                                "role": {"type": "STRING", "description": "Rol profesional buscado"},
                                "limit": {"type": "INTEGER", "description": "Cantidad de resultados"},
                            },
                        },
                        "is_complete": {
                            "type": "BOOLEAN",
                            "description": (
                                "True solo si todos los parámetros requeridos para el target_entity_type actual "
                                "están completos (e.g. location, industries, keywords y opcionalmente role/profile_id según corresponda) "
                                "y el usuario confirmó. No implica que la búsqueda se ejecutó; el usuario debe pulsar Ejecutar."
                            ),
                        },
                    },
                    "required": ["assistant_response", "extracted_config", "is_complete"],
                },
            },
        }

        try:
            from apps.scrapers.models import ExternalServiceCall
            from apps.scrapers.services.external_call_service import call_gemini_generate_content

            data = call_gemini_generate_content(
                user=session.user,
                operation=ExternalServiceCall.Operation.CHAT,
                payload=payload,
                timeout=15,
                chat_session=session,
            )

            candidates = data.get("candidates", [])
            if candidates:
                content_parts = candidates[0].get("content", {}).get("parts", [])
                if content_parts:
                    raw_json = content_parts[0].get("text", "").strip()
                    logger.debug(f"[SCRAPER CHAT] Raw JSON response: {raw_json}")
                    result = json.loads(raw_json)

                    extracted = result.get("extracted_config", {})
                    reply_text = result.get("assistant_response", "")

                    if session.config:
                        apply_config_data(
                            config=session.config,
                            data=extracted,
                            session=session,
                            is_complete=False,
                        )
                        session.refresh_from_db()
                        is_complete = (
                            bool(result.get("is_complete", False))
                            and is_search_config_ready(session.final_config)
                        )
                        if is_complete != session.is_complete:
                            session.is_complete = is_complete
                            session.save(update_fields=['is_complete', 'updated_at'])
                    else:
                        merged_config = {**session.final_config}
                        for key, value in extracted.items():
                            if value is not None and value != "":
                                merged_config[key] = value
                        is_complete = (
                            bool(result.get("is_complete", False))
                            and is_search_config_ready(merged_config)
                        )
                        session.final_config = merged_config
                        session.is_complete = is_complete
                        session.save(update_fields=['final_config', 'is_complete', 'updated_at'])

                    ScraperChatMessage.objects.create(
                        session=session,
                        sender=ScraperChatMessage.SenderType.ASSISTANT,
                        content=reply_text,
                        extracted_config=session.final_config,
                    )

                    return ScraperChatService._build_response(
                        session=session,
                        reply=reply_text,
                        is_complete=is_complete,
                    )

            raise ValueError("Invalid candidates/parts in Gemini response.")

        except Exception as e:
            logger.error(f"[SCRAPER CHAT] Error in Gemini chat completion: {str(e)}")
            reply_err = "Ocurrió un error al procesar tu mensaje. ¿Podrías intentar nuevamente?"
            ScraperChatMessage.objects.create(
                session=session,
                sender=ScraperChatMessage.SenderType.ASSISTANT,
                content=reply_err,
                extracted_config=session.final_config,
            )
            return ScraperChatService._build_response(
                session=session,
                reply=reply_err,
                is_complete=session.is_complete,
            )
