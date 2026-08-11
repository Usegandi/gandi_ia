import os
import re
import asyncio
import httpx
from urllib.parse import urlparse
from bs4 import BeautifulSoup
from typing import List, Dict, Any
from schemas.scrape_schemas import UniversalScrapeRequest
from services.notifier import WebhookNotifier
from services.scrapingbee_service import ScrapingBeeConnector
import logging

logger = logging.getLogger(__name__)

EMAIL_REGEX = re.compile(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')
EXCLUDE_EXTENSIONS = ('.png', '.jpg', '.jpeg', '.gif', '.svg', '.css', '.js', '.webp', '.ico')

EMPTY_CONTACT_METADATA = {
    "emails": [],
    "phones": [],
    "linkedin": "",
    "instagram": "",
    "facebook": "",
    "twitter": "",
    "youtube": "",
}

def extract_contacts_from_html(html_content: str) -> dict:
    """
    Extracts emails, phone numbers, and social media links from HTML content.
    """
    soup = BeautifulSoup(html_content, "html.parser")
    
    emails = set()
    phones = set()
    social_links = {
        "linkedin": "",
        "instagram": "",
        "facebook": "",
        "twitter": "",
        "youtube": ""
    }
    
    # 1. Extract from links (<a> tags)
    for a in soup.find_all("a", href=True):
        href = a["href"].strip()
        
        if href.startswith("mailto:"):
            email = href[7:].split("?")[0].strip()
            if email and EMAIL_REGEX.match(email):
                emails.add(email)
        elif href.startswith("tel:"):
            phone = href[4:].split("?")[0].strip()
            if phone:
                phones.add(phone)
        else:
            # Detect social links
            parsed_href = urlparse(href)
            domain = parsed_href.netloc.lower()
            if "linkedin.com" in domain:
                social_links["linkedin"] = href
            elif "instagram.com" in domain:
                social_links["instagram"] = href
            elif "facebook.com" in domain:
                social_links["facebook"] = href
            elif "twitter.com" in domain or "x.com" in domain:
                social_links["twitter"] = href
            elif "youtube.com" in domain or "youtu.be" in domain:
                social_links["youtube"] = href

    # 2. Extract from body text
    text_content = soup.get_text()
    for match in EMAIL_REGEX.findall(text_content):
        match = match.strip()
        if not any(match.lower().endswith(ext) for ext in EXCLUDE_EXTENSIONS):
            emails.add(match)

    # 3. Generic phone regex in text if none found in tel: links
    if not phones:
        phone_regex = re.compile(r'\+?[0-9]{1,4}[-.\s]?\(?[0-9]{1,3}\)?[-.\s]?[0-9]{3,4}[-.\s]?[0-9]{3,4}')
        for match in phone_regex.findall(text_content):
            cleaned = match.strip()
            digits_only = "".join(c for c in cleaned if c.isdigit())
            if 7 <= len(digits_only) <= 15:
                phones.add(cleaned)

    email_list = sorted(list(emails))
    phone_list = sorted(list(phones))
    
    return {
        "email": email_list[0] if email_list else "",
        "phone": phone_list[0] if phone_list else "",
        "emails": email_list,
        "phones": phone_list,
        "social_links": social_links
    }

class WebExtractorService:
    """
    Service for extracting search results from Google Search using ScrapingBee API.
    """
    def __init__(self, webhook_url: str):
        self.notifier = WebhookNotifier(webhook_url)

    def _resolve_search_queries(self, request: UniversalScrapeRequest) -> List[str]:
        queries = [q.strip() for q in (request.search_queries or []) if q and q.strip()]
        if not queries and request.keywords:
            queries = [request.keywords.strip()]
        return queries

    async def _enrich_result(self, client: httpx.AsyncClient, semaphore: asyncio.Semaphore, result: dict) -> dict:
        url = result.get("url")
        if not url:
            result["metadata"] = dict(EMPTY_CONTACT_METADATA)
            return result

        async with semaphore:
            try:
                headers = {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
                    "Accept-Language": "en-US,en;q=0.5",
                }
                logger.info(f"Enriching result: fetching landing page {url}")
                response = await client.get(url, headers=headers, timeout=8.0, follow_redirects=True)
                if response.status_code == 200:
                    contacts = extract_contacts_from_html(response.text)
                    result["email"] = contacts["email"]
                    result["phone"] = contacts["phone"]
                    result["metadata"] = {
                        "emails": contacts["emails"],
                        "phones": contacts["phones"],
                        **contacts["social_links"],
                    }
                else:
                    logger.warning(f"Failed to fetch {url}, status code: {response.status_code}")
                    result["metadata"] = dict(EMPTY_CONTACT_METADATA)
            except Exception as e:
                logger.warning(f"Error fetching landing page {url}: {e}")
                result["metadata"] = dict(EMPTY_CONTACT_METADATA)

        return result

    async def scrape(self, request: UniversalScrapeRequest) -> List[Dict[str, Any]]:
        """
        Executes Google search via ScrapingBee using pagination, parses the organic results, and triggers the webhook.
        """

        search_queries = self._resolve_search_queries(request)
        query_preview = " | ".join(search_queries[:3])
        if len(search_queries) > 3:
            query_preview += f" (+{len(search_queries) - 3} más)"

        await self.notifier.send_update({
            "status": "RUNNING",
            "logs": [{"level": "INFO", "message": f"🚀 Iniciando búsqueda web vía ScrapingBee. Queries ({len(search_queries)}): '{query_preview}'"}]
        })

        api_key = os.getenv("SCRAPING_BEE_KEY")
        if not api_key:
            err_msg = "Error: SCRAPING_BEE_KEY no está configurado en las variables de entorno."
            logger.error(err_msg)
            await self.notifier.send_update({
                "status": "FAILED",
                "error_message": err_msg,
                "logs": [{"level": "ERROR", "message": err_msg}]
            })
            return []

        limit = request.limit or 25
        max_limit = min(limit, 100)
        per_query_limit = max(1, (max_limit + len(search_queries) - 1) // len(search_queries))
        pages_needed = (per_query_limit + 9) // 10
        
        results = []
        seen_urls = set()
        requests_count = 0

        try:
            connector = ScrapingBeeConnector(api_key=api_key)
            
            for query_idx, query in enumerate(search_queries, start=1):
                query_results_before = len(results)

                for page_num in range(1, pages_needed + 1):
                    await self.notifier.send_update({
                        "logs": [{"level": "INFO", "message": f"🌐 ScrapingBee query {query_idx}/{len(search_queries)} (página {page_num}/{pages_needed}): '{query}'"}]
                    })
                    
                    data = await connector.google_search(query, page=page_num, job_id=request.job_id)
                    requests_count += 1
                    
                    organic_results = data.get("organic_results", [])
                    if not organic_results and "body" in data:
                        organic_results = data.get("body", {}).get("organic_results", [])
                        
                    if not organic_results:
                        logger.info(f"No organic results found for query {query_idx} page {page_num}.")
                        break
                    
                    for result in organic_results:
                        title = result.get("title", "N/A")
                        url_res = result.get("url", "")
                        description = result.get("description", "")
                        if url_res and url_res in seen_urls:
                            continue
                        if url_res:
                            seen_urls.add(url_res)
                        
                        results.append({
                            "name": title,
                            "title": title,
                            "url": url_res,
                            "website": url_res,
                            "description": description,
                            "snippet": description,
                            "location": "",
                        })
                    
                    if len(results) >= max_limit or len(results) - query_results_before >= per_query_limit:
                        break
                
                if len(results) >= max_limit:
                    break
            
            results = results[:max_limit]

            if results:
                await self.notifier.send_update({
                    "logs": [{"level": "INFO", "message": f"🔍 Enriqueciendo {len(results)} prospectos con información de sus sitios web..."}]
                })
                semaphore = asyncio.Semaphore(5)
                async with httpx.AsyncClient() as client:
                    enrich_tasks = [self._enrich_result(client, semaphore, r) for r in results]
                    results = await asyncio.gather(*enrich_tasks)

            await self.notifier.send_update({
                "status": "COMPLETED",
                "results": results,
                "requests_count": requests_count,
                "logs": [{"level": "INFO", "message": f"🏁 ScrapingBee completado. {len(search_queries)} queries, {len(results)} resultados únicos con {requests_count} peticiones."}]
            })
            return results

        except Exception as e:
            err_msg = f"Error durante la extracción con ScrapingBee: {str(e)}"
            logger.error(err_msg)
            await self.notifier.send_update({
                "status": "FAILED",
                "error_message": err_msg,
                "logs": [{"level": "ERROR", "message": err_msg}]
            })
            return []
