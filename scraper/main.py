from fastapi import FastAPI, Depends, HTTPException, Header
from mangum import Mangum
import os
from schemas.scrape_schemas import UniversalScrapeRequest

# Safe Sentry integration for FastAPI
sentry_dsn = os.getenv("SENTRY_DSN")
if sentry_dsn:
    try:
        import sentry_sdk
        from sentry_sdk.integrations.fastapi import FastapiIntegration
        sentry_sdk.init(
            dsn=sentry_dsn,
            environment=os.getenv("SENTRY_ENVIRONMENT", "production"),
            integrations=[FastapiIntegration()],
            traces_sample_rate=float(os.getenv("SENTRY_TRACES_SAMPLE_RATE", "0.1")),
        )
    except ImportError:
        pass

app = FastAPI(title="Gandi Scraper Service")


# Basic security to prevent unauthorized usage of the Lambda URL
API_KEY = os.getenv("SCRAPER_API_KEY", "dummy-key-for-now")

async def verify_api_key(x_api_key: str = Header(None)):
    if x_api_key != API_KEY:
        raise HTTPException(status_code=403, detail="Invalid API Key")

# router setup
@app.post("/api/sentry-test", dependencies=[Depends(verify_api_key)])
async def trigger_sentry_test():
    """
    Deliberately triggers an exception to test Sentry integration.
    """
    raise ValueError("Deliberate FastAPI Scraper Sentry Integration Test Error.")

@app.post("/scrape", dependencies=[Depends(verify_api_key)])
async def scrape_unified(payload: UniversalScrapeRequest):

    """
    Unified dispatcher endpoint for Google Maps and LinkedIn.
    """
    if payload.source == "google_maps":
        raise HTTPException(status_code=400, detail="Google Maps source is no longer supported.")
        
    if payload.source == "web":
        from services.web_extractor import WebExtractorService
        service = WebExtractorService(payload.webhook_url)
        results = await service.scrape(payload)
        return {"status": "success", "job_id": payload.job_id, "results_count": len(results or [])}
    
    raise HTTPException(status_code=400, detail=f"Invalid source: {payload.source}")


@app.get("/health")
async def health_check():
    return {"status": "ok"}

# AWS Lambda Handler
handler = Mangum(app)
