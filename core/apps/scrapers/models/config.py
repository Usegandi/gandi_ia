from django.db import models
from django.conf import settings
from apps.profiles.models import ProfessionalProfile

class ScraperConfig(models.Model):
    class SearchType(models.TextChoices):
        LOCAL = 'LOCAL', 'Google Maps / Negocios Locales'
        LINKEDIN_COMPANIES = 'LINKEDIN_COMPANIES', 'LinkedIn (Páginas de Empresas)'
        LINKEDIN_POSTS = 'LINKEDIN_POSTS', 'LinkedIn (Publicaciones de Actividad)'
        WEB = 'WEB', 'Web General'

    class TargetEntityType(models.TextChoices):
        PEOPLE = 'PEOPLE', 'Personas'
        COMPANIES = 'COMPANIES', 'Empresas'
        PLACES = 'PLACES', 'Lugares'
        JOBS = 'JOBS', 'Oportunidades de empleo'
        PROJECTS = 'PROJECTS', 'Proyectos'
        OTHER = 'OTHER', 'Otros'

    class CompanySize(models.TextChoices):
        LARGE = 'LARGE', 'Grandes compañías'
        PYMES = 'PYMES', 'Pymes'
        LOCAL = 'LOCAL', 'Negocios locales'
        ALL = 'ALL', 'Todas'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='scraper_configs'
    )
    profile = models.ForeignKey(
        ProfessionalProfile,
        on_delete=models.CASCADE,
        related_name='scraper_configs'
    )
    name = models.CharField(max_length=150)
    keywords = models.CharField(max_length=500, blank=True, default="", help_text="Comma separated keywords")
    location = models.CharField(max_length=255, blank=True)
    industries = models.CharField(max_length=500, blank=True)
    company_area = models.CharField(max_length=255, blank=True)
    company_size = models.CharField(
        max_length=20,
        choices=CompanySize.choices,
        default=CompanySize.ALL,
        help_text="Tamaño de la empresa"
    )
    language = models.CharField(max_length=100, blank=True, default='es')
    role = models.CharField(max_length=255, help_text="Required role to evaluate lead match against", default="", blank=True)
    match_level = models.IntegerField(
        default=90,
        help_text="Match level percentile cutoff (1-100)"
    )
    min_match_score = models.FloatField(
        default=55.0,
        help_text="Absolute minimum match score (1-100) required to save a lead"
    )
    search_type = models.CharField(
        max_length=20,
        choices=SearchType.choices,
        default=SearchType.WEB
    )
    target_entity_type = models.CharField(
        max_length=30,
        choices=TargetEntityType.choices,
        default=TargetEntityType.JOBS,
        help_text="Tipo de entidad que se espera extraer de la búsqueda"
    )
    limit = models.IntegerField(default=25, help_text="Number of results to extract")
    is_draft = models.BooleanField(
        default=False,
        help_text="True while the config is being built via chat/form before execution"
    )
    is_active = models.BooleanField(default=True)
    is_archived = models.BooleanField(default=False)
    
    last_run_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

