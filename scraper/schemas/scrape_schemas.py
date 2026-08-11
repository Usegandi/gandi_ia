from pydantic import BaseModel, Field
from typing import Optional, List, Union

class UniversalScrapeRequest(BaseModel):
    job_id: str
    keywords: str
    search_queries: List[str] = Field(default_factory=list)
    source: str = "google_maps"  # Default for backward compatibility: google_maps, linkedin_companies, linkedin_posts
    city: str = ""
    province: str = ""
    country: str = ""
    location: str = ""
    industries: str = ""
    company_area: str = ""
    language: str = ""
    webhook_url: str
    silent: bool = False
    limit: int = 25

class ScraperLog(BaseModel):
    level: str
    message: str
