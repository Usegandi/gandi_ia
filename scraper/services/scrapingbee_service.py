import asyncio
import logging
import time
from typing import Dict, Any
from scrapingbee import ScrapingBeeClient

from services.external_call_logger import log_external_call_to_core
from services.provider_trace import build_traced_response_body

logger = logging.getLogger(__name__)

class ScrapingBeeConnector:
    """
    Abstracción centralizada para conexiones externas a la API de ScrapingBee.
    Utiliza el SDK oficial de ScrapingBee y envuelve sus llamadas síncronas en
    contexto asíncrono no bloqueante.
    """
    def __init__(self, api_key: str):
        if not api_key:
            raise ValueError("SCRAPING_BEE_KEY no proporcionada.")
        self.client = ScrapingBeeClient(api_key=api_key)

    async def _async_get(self, url: str, params: Dict[str, Any]) -> Any:
        """
        Ejecuta la llamada get del cliente ScrapingBee en un thread pool asíncrono
        para evitar bloquear el loop de eventos principal de FastAPI.
        """
        # Delegamos la llamada bloqueante a un hilo secundario de forma nativa con asyncio
        return await asyncio.to_thread(self.client.get, url, params=params)

    async def google_search(
        self,
        query: str,
        page: int = 1,
        job_id: str | None = None,
    ) -> Dict[str, Any]:
        """
        Realiza una búsqueda en Google utilizando el motor dedicado de ScrapingBee (Google Store API),
        a través del SDK oficial de ScrapingBeeClient.
        """
        logger.info(f"Iniciando consulta de Google Search vía ScrapingBee SDK. Query: '{query}', página: {page}")
        request_body = {
            "endpoint": "https://app.scrapingbee.com/api/v1/store/google",
            "search": query,
            "page": page,
        }
        started = time.monotonic()
        status = "ERROR"
        http_status = None
        response_data: Dict[str, Any] = {}
        error_message = ""
        http_response = None

        def _call_google_store():
            original_api_url = self.client.api_url
            self.client.api_url = "https://app.scrapingbee.com/api/v1/store/google"
            try:
                response = self.client.get(
                    url="",
                    params={
                        "search": query,
                        "page": page
                    }
                )
                response.raise_for_status()
                return response
            finally:
                self.client.api_url = original_api_url

        try:
            http_response = await asyncio.to_thread(_call_google_store)
            http_status = http_response.status_code
            response_data = http_response.json()
            status = "SUCCESS"
            return response_data
        except Exception as exc:
            error_message = str(exc)
            http_response = getattr(exc, 'response', None)
            if http_response is not None:
                http_status = http_response.status_code
                try:
                    response_data = http_response.json()
                except Exception:
                    response_data = {"raw_text": getattr(http_response, 'text', '')}
            raise
        finally:
            duration_ms = int((time.monotonic() - started) * 1000)
            traced_response = build_traced_response_body(
                data=response_data,
                response=http_response,
                operation="GOOGLE_SEARCH",
            )
            await log_external_call_to_core(
                job_id=job_id,
                provider="SCRAPINGBEE",
                operation="GOOGLE_SEARCH",
                status=status,
                request_body=request_body,
                response_body=traced_response,
                http_status=http_status,
                duration_ms=duration_ms,
                error_message=error_message,
            )
