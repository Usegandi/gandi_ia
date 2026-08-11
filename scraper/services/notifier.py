import os
import httpx
from typing import Any


class WebhookNotifier:
    def __init__(self, webhook_url: str, api_key: str | None = None):
        self.webhook_url = webhook_url
        self.api_key = api_key or os.getenv("SCRAPER_API_KEY", "")
        self.client = httpx.AsyncClient()

    async def send_update(self, payload: Any):
        try:
            if hasattr(payload, "model_dump"):
                data = payload.model_dump(exclude_none=True)
            elif hasattr(payload, "dict"):
                data = payload.dict(exclude_none=True)
            else:
                data = payload

            headers = {}
            if self.api_key:
                headers["X-API-Key"] = self.api_key

            print(f"WebhookNotifier: Sending payload to {self.webhook_url}")
            response = await self.client.post(
                self.webhook_url,
                json=data,
                headers=headers,
                timeout=120.0,
            )
            print(f"WebhookNotifier: Server responded with Status {response.status_code}.")
        except Exception as e:
            print(f"WebhookNotifier: Request Exception! Failed to send webhook: {e} (Type: {type(e).__name__})")

    async def close(self):
        await self.client.aclose()
