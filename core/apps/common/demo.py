"""
Lógica compartida de DEMO (seed + reset) con los DATOS REALES (Sofía).

- seed_demo_data(fresh=False): siembra la cuenta demo (Martin Alvarez) de forma idempotente.
- reset_demo_data(): borra tokens + TODOS los datos de la cuenta demo y re-siembra (atómico).

Credenciales/login por env var (defaults abajo). El CONTENIDO real vive en las constantes
PROFILES / SEARCHES / PORTFOLIO / LEADS → editables para futuras cargas.

Limpieza aplicada sobre el origen:
- Teléfonos: se elimina el `=` inicial (artefacto de Google Sheets) vía _clean_phone().
  (La data entregada ya venía sin `=`; el strip queda como red de seguridad.)
- VerdeClick: email/website unificados a "verdeclick" (ya venían consistentes en la data entregada).

NO toca el runtime excluido (Celery/ingestion/scoring/Gemini): solo escribe filas.
"""
import os
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone
from rest_framework.authtoken.models import Token

from apps.gandiusers.services.user_service import user_create
from apps.profiles.services import (
    job_result_bulk_tag,
    job_result_create,
    job_result_note_create,
    profile_create,
)
from apps.profiles.models import JobResult, JobResultNote, OpportunityTag, ProfessionalProfile
from apps.scrapers.services.config_service import scraper_config_create
from apps.scrapers.models import ScraperConfig, ScrapingJob, ScrapingResult
from apps.portfolio.models import PortfolioProject
from apps.portfolio.services import create_portfolio_project
from apps.notifications.models import Notification

User = get_user_model()

# ── Cuenta demo (login por env var; nombre visible: Martin Alvarez) ──────────
STAFF_USERNAME = os.getenv("DEMO_USERNAME", "demo")
STAFF_EMAIL = os.getenv("DEMO_EMAIL", "demo@usegandi.com")
DEMO_PASSWORD = os.getenv("DEMO_PASSWORD", "demo12345")
DEMO_CREDITS = int(os.getenv("DEMO_CREDITS", "100"))
DEMO_FIRST_NAME = "Martin"
DEMO_LAST_NAME = "Alvarez"

# Solo una cuenta demo. (Legacy: 'demo_user' se limpia si existiera.)
DEMO_USERNAMES = (STAFF_USERNAME, "demo_user")

# ── DATOS REALES (Sofía) ─────────────────────────────────────────────────────
PROFILES = [
    {
        "title": "Desarrollador Backend Python",
        "description": (
            "Especialista en construccion de APIs, automatizacion de procesos e integraciones para "
            "empresas en crecimiento. Busca proyectos donde pueda aportar arquitectura backend, "
            "escalabilidad y sistemas internos confiables."
        ),
        "skills": ["Python", "Django", "PostgreSQL", "APIs REST", "Celery", "Docker"],
    },
    {
        "title": "Consultor en Automatizacion Comercial",
        "description": (
            "Perfil orientado a ayudar equipos comerciales B2B a mejorar prospeccion, seguimiento de "
            "leads y reporting usando herramientas digitales e integraciones."
        ),
        "skills": ["CRM", "Automatizacion", "HubSpot", "Zapier", "Google Sheets", "Email outreach"],
    },
    {
        "title": "Product Builder No-Code/Low-Code",
        "description": (
            "Creador de MVPs y herramientas internas rapidas para startups, agencias y equipos "
            "operativos que necesitan validar ideas sin ciclos largos de desarrollo."
        ),
        "skills": ["Bubble", "Airtable", "Make", "Webflow", "APIs", "UX"],
    },
]

SEARCHES = [
    {
        "name": "Backend para Fintechs en Buenos Aires",
        "profile": "Desarrollador Backend Python",
        "role": "Backend Developer Python",
        "keywords": "python, django, fintech, api, pagos",
        "location": "Buenos Aires, Argentina",
        "industries": "Fintech",
        "company_area": "Tecnologia / Producto",
        "limit": 25,
    },
    {
        "name": "Automatizacion Comercial para Agencias B2B",
        "profile": "Consultor en Automatizacion Comercial",
        "role": "Consultor de automatizacion comercial",
        "keywords": "crm, automatizacion, ventas b2b, leads",
        "location": "Argentina",
        "industries": "Marketing, SaaS, Consultoria",
        "company_area": "Comercial / Growth",
        "limit": 25,
    },
    {
        "name": "MVPs No-Code para Startups LatAm",
        "profile": "Product Builder No-Code/Low-Code",
        "role": "Product Builder No-Code",
        "keywords": "mvp, no-code, startup, airtable, bubble",
        "location": "Latinoamerica",
        "industries": "Startups, SaaS, Servicios digitales",
        "company_area": "Producto / Operaciones",
        "limit": 25,
    },
    {
        "name": "Integraciones Backend para E-commerce",
        "profile": "Desarrollador Backend Python",
        "role": "Backend Integration Developer",
        "keywords": "ecommerce, integraciones, api, shopify, pagos",
        "location": "Remoto",
        "industries": "E-commerce",
        "company_area": "Operaciones / Tecnologia",
        "limit": 25,
    },
]

# PortfolioProject NO tiene campo 'technologies' → las tecnologias se anexan a la descripcion.
PORTFOLIO = [
    {
        "title": "API de Gestion Comercial B2B",
        "description": (
            "Desarrollo de una API REST para centralizar clientes, oportunidades, tareas comerciales "
            "y reportes de seguimiento para una consultora B2B."
        ),
        "url": "https://portfolio-demo.gandi.app/api-comercial",
        "technologies": ["Django", "PostgreSQL", "Celery", "Docker"],
    },
    {
        "title": "Automatizacion de Leads para Agencia",
        "description": (
            "Implementacion de un flujo automatico para capturar leads desde formularios, "
            "enriquecerlos y enviarlos a un CRM con alertas al equipo comercial."
        ),
        "url": "https://portfolio-demo.gandi.app/leads-agencia",
        "technologies": ["Make", "HubSpot", "Google Sheets", "APIs"],
    },
    {
        "title": "Dashboard Operativo para E-commerce",
        "description": (
            "Panel interno para visualizar ventas, stock, ordenes pendientes y metricas de "
            "performance conectando multiples fuentes de datos."
        ),
        "url": "https://portfolio-demo.gandi.app/dashboard-ecommerce",
        "technologies": ["React", "Django REST", "PostgreSQL"],
    },
    {
        "title": "MVP No-Code para Reservas",
        "description": (
            "Prototipo funcional de sistema de reservas para negocios de servicios, con agenda, "
            "pagos manuales y notificaciones automaticas."
        ),
        "url": "https://portfolio-demo.gandi.app/mvp-reservas",
        "technologies": ["Bubble", "Airtable", "Webhooks"],
    },
]

# 30 leads. 'industria' -> metadata; 'opportunity' -> is_opportunity; 'tags'/'note' solo si aplica.
LEADS = [
    {"company": "NexoPay", "title": "Integraciones backend para plataforma de pagos", "industria": "Fintech", "location": "Buenos Aires, Argentina", "description": "Plataforma de pagos digitales para comercios medianos que esta ampliando sus integraciones con bancos y billeteras virtuales.", "email": "tecnologia@nexopay.com.ar", "phone": "+54 11 4821-7390", "website": "https://nexopay-demo.com", "source_url": "https://nexopay-demo.com/integraciones", "score": 94, "opportunity": True, "tags": ["Prioridad alta", "Fintech"], "note": "Buen encaje para ofrecer soporte backend en integraciones de pagos.", "search": "Backend para Fintechs en Buenos Aires", "profile": "Desarrollador Backend Python"},
    {"company": "ShopLinker", "title": "Conexion entre tiendas online y marketplaces", "industria": "E-commerce SaaS", "location": "Remoto LatAm", "description": "Herramienta que conecta tiendas online con marketplaces, operadores logisticos y sistemas contables.", "email": "integrations@shoplinker.io", "phone": "+54 11 6220-4718", "website": "https://shoplinker-demo.io", "source_url": "https://shoplinker-demo.io/api-partners", "score": 92, "opportunity": True, "tags": ["Prioridad alta", "Integraciones"], "note": "Contactar esta semana. Parece una cuenta con necesidad clara de integraciones.", "search": "Integraciones Backend para E-commerce", "profile": "Desarrollador Backend Python"},
    {"company": "B2B Leads Studio", "title": "Automatizacion de research y scoring de cuentas", "industria": "Marketing B2B", "location": "Remoto", "description": "Agencia especializada en prospeccion outbound para empresas SaaS. Busca mejorar scraping, enriquecimiento y reportes.", "email": "partners@b2bleadsstudio.com", "phone": "+54 11 3021-8850", "website": "https://b2bleadsstudio-demo.com", "source_url": "https://b2bleadsstudio-demo.com/growth-ops", "score": 90, "opportunity": True, "tags": ["Prioridad alta", "Automatizacion"], "note": "Proponer piloto corto con dashboard de leads calificados.", "search": "Automatizacion Comercial para Agencias B2B", "profile": "Consultor en Automatizacion Comercial"},
    {"company": "FacturaSimple", "title": "APIs para facturacion y cobranzas", "industria": "Fintech / SaaS", "location": "Buenos Aires, Argentina", "description": "Herramienta de facturacion y cobranza para freelancers y pymes. Requiere mejoras en APIs e integraciones contables.", "email": "producto@facturasimple.io", "phone": "+54 11 6138-4429", "website": "https://facturasimple-demo.io", "source_url": "https://facturasimple-demo.io/desarrolladores", "score": 88, "opportunity": True, "tags": ["Fintech", "SaaS"], "note": "", "search": "Backend para Fintechs en Buenos Aires", "profile": "Desarrollador Backend Python"},
    {"company": "MarketLoop", "title": "Automatizacion de CRM para agencia B2B", "industria": "Marketing", "location": "Buenos Aires, Argentina", "description": "Agencia B2B enfocada en generacion de demanda para empresas tecnologicas. Busca ordenar procesos de prospeccion y CRM.", "email": "growth@marketloop.com.ar", "phone": "+54 11 3902-7740", "website": "https://marketloop-demo.com.ar", "source_url": "https://marketloop-demo.com.ar/servicios", "score": 85, "opportunity": True, "tags": ["CRM", "Interesado"], "note": "Respondieron el mail. Agendar seguimiento para la semana que viene.", "search": "Automatizacion Comercial para Agencias B2B", "profile": "Consultor en Automatizacion Comercial"},
    {"company": "DataFaro", "title": "Mejoras de API para plataforma de metricas", "industria": "SaaS", "location": "Buenos Aires, Argentina", "description": "Startup que ofrece tableros de metricas comerciales para pymes B2B. Esta fortaleciendo su producto y sus integraciones.", "email": "founders@datafaro.io", "phone": "+54 11 6043-2281", "website": "https://datafaro-demo.io", "source_url": "https://datafaro-demo.io/product", "score": 83, "opportunity": True, "tags": ["SaaS"], "note": "Validar presupuesto antes de avanzar.", "search": "Backend para Fintechs en Buenos Aires", "profile": "Desarrollador Backend Python"},
    {"company": "RutaCloud", "title": "Integraciones para plataforma de rutas", "industria": "Logistica SaaS", "location": "Bogota, Colombia", "description": "Plataforma para planificacion de rutas y control de entregas. Esta buscando fortalecer su backend de integraciones.", "email": "engineering@rutacloud.co", "phone": "+57 601 742 9903", "website": "https://rutacloud-demo.co", "source_url": "https://rutacloud-demo.co/integraciones", "score": 81, "opportunity": True, "tags": ["Integraciones"], "note": "Pedir reunion tecnica para entender volumen de operaciones.", "search": "Integraciones Backend para E-commerce", "profile": "Desarrollador Backend Python"},
    {"company": "CloudMesa", "title": "Integraciones POS para restaurantes", "industria": "SaaS gastronomico", "location": "Buenos Aires, Argentina", "description": "Software para restaurantes que centraliza reservas, pedidos y metricas. Esta evaluando nuevas integraciones con sistemas POS.", "email": "producto@cloudmesa.app", "phone": "+54 11 5580-7702", "website": "https://cloudmesa-demo.app", "source_url": "https://cloudmesa-demo.app/integraciones", "score": 78, "opportunity": True, "tags": [], "note": "", "search": "Integraciones Backend para E-commerce", "profile": "Desarrollador Backend Python"},
    {"company": "AgroNube", "title": "Sistema de gestion para productores", "industria": "AgTech", "location": "Santa Fe, Argentina", "description": "Software de gestion para productores agropecuarios, con foco en trazabilidad, clima y administracion de lotes.", "email": "producto@agronube.com", "phone": "+54 342 455-9021", "website": "https://agronube-demo.com", "source_url": "https://agronube-demo.com/plataforma", "score": 76, "opportunity": False, "tags": [], "note": "", "search": "MVPs No-Code para Startups LatAm", "profile": "Product Builder No-Code/Low-Code"},
    {"company": "ReservaPro", "title": "Integraciones de reservas y pagos", "industria": "Turismo SaaS", "location": "Bariloche, Argentina", "description": "Sistema de reservas para alojamientos boutique. Necesita integraciones con pagos, calendarios y canales de venta.", "email": "soporte@reservapro.com.ar", "phone": "+54 294 452-6107", "website": "https://reservapro-demo.com.ar", "source_url": "https://reservapro-demo.com.ar/features", "score": 74, "opportunity": True, "tags": ["SaaS"], "note": "Enviar propuesta simple de integraciones con calendario y pagos.", "search": "MVPs No-Code para Startups LatAm", "profile": "Product Builder No-Code/Low-Code"},
    {"company": "HealthBridge", "title": "Interoperabilidad para clinicas", "industria": "HealthTech", "location": "Santiago de Chile", "description": "SaaS para coordinacion entre clinicas, laboratorios y pacientes. Esta expandiendo modulos de interoperabilidad.", "email": "tech@healthbridge.cl", "phone": "+56 2 2945 8831", "website": "https://healthbridge-demo.cl", "source_url": "https://healthbridge-demo.cl/interoperabilidad", "score": 72, "opportunity": False, "tags": [], "note": "", "search": "Backend para Fintechs en Buenos Aires", "profile": "Desarrollador Backend Python"},
    {"company": "ClickMayorista", "title": "Automatizacion de pedidos mayoristas", "industria": "E-commerce B2B", "location": "Buenos Aires, Argentina", "description": "Portal mayorista para distribuidores regionales. Necesita automatizar pedidos recurrentes e integrar medios de pago.", "email": "producto@clickmayorista.com", "phone": "+54 11 4988-3402", "website": "https://clickmayorista-demo.com", "source_url": "https://clickmayorista-demo.com/proveedores", "score": 70, "opportunity": True, "tags": ["E-commerce"], "note": "", "search": "Integraciones Backend para E-commerce", "profile": "Desarrollador Backend Python"},
    {"company": "LegalFlow", "title": "Automatizacion documental para estudios juridicos", "industria": "LegalTech", "location": "Buenos Aires, Argentina", "description": "Plataforma para estudios juridicos que automatiza gestion documental, vencimientos y comunicacion con clientes.", "email": "operaciones@legalflow.com.ar", "phone": "+54 11 4772-3109", "website": "https://legalflow-demo.com.ar", "source_url": "https://legalflow-demo.com.ar/producto", "score": 68, "opportunity": False, "tags": [], "note": "", "search": "Automatizacion Comercial para Agencias B2B", "profile": "Consultor en Automatizacion Comercial"},
    {"company": "FinCasa", "title": "Integraciones con entidades financieras", "industria": "PropTech / Fintech", "location": "Buenos Aires, Argentina", "description": "Plataforma que conecta compradores de vivienda con opciones de financiacion. Requiere integraciones con entidades financieras.", "email": "alianzas@fincasa.com.ar", "phone": "+54 11 5263-9104", "website": "https://fincasa-demo.com.ar", "source_url": "https://fincasa-demo.com.ar/partners", "score": 66, "opportunity": False, "tags": [], "note": "", "search": "Backend para Fintechs en Buenos Aires", "profile": "Desarrollador Backend Python"},
    {"company": "EducaLab", "title": "Reporting y certificados automaticos", "industria": "Educacion", "location": "La Plata, Argentina", "description": "Plataforma de cursos corporativos que busca mejorar reporting, gestion de usuarios y automatizacion de certificados.", "email": "contacto@educalab.com.ar", "phone": "+54 221 489-3312", "website": "https://educalab-demo.com.ar", "source_url": "https://educalab-demo.com.ar/empresas", "score": 64, "opportunity": False, "tags": [], "note": "", "search": "MVPs No-Code para Startups LatAm", "profile": "Product Builder No-Code/Low-Code"},
    {"company": "Norte Solar", "title": "Seguimiento comercial para energia solar", "industria": "Energia", "location": "Salta, Argentina", "description": "Instaladora de paneles solares para industrias y comercios. Busca ordenar su pipeline comercial y seguimiento postventa.", "email": "ventas@nortesolar.com.ar", "phone": "+54 387 421-7305", "website": "https://nortesolar-demo.com.ar", "source_url": "https://nortesolar-demo.com.ar/empresas", "score": 61, "opportunity": False, "tags": [], "note": "", "search": "Automatizacion Comercial para Agencias B2B", "profile": "Consultor en Automatizacion Comercial"},
    {"company": "BioMarket", "title": "Sincronizacion de tienda fisica y online", "industria": "Retail saludable", "location": "Mar del Plata, Argentina", "description": "Cadena de tiendas saludables con venta online incipiente. Necesita conectar stock fisico, tienda web y campanas.", "email": "admin@biomarket.com.ar", "phone": "+54 223 474-2280", "website": "https://biomarket-demo.com.ar", "source_url": "https://biomarket-demo.com.ar/online", "score": 58, "opportunity": False, "tags": [], "note": "", "search": "Integraciones Backend para E-commerce", "profile": "Desarrollador Backend Python"},
    {"company": "NovaCapital", "title": "Onboarding y reportes internos", "industria": "Servicios financieros", "location": "Lima, Peru", "description": "Consultora financiera para pymes que busca automatizar onboarding, scoring comercial y reportes internos.", "email": "contacto@novacapital.pe", "phone": "+51 1 706 4431", "website": "https://novacapital-demo.pe", "source_url": "https://novacapital-demo.pe/servicios", "score": 55, "opportunity": False, "tags": [], "note": "", "search": "Automatizacion Comercial para Agencias B2B", "profile": "Consultor en Automatizacion Comercial"},
    {"company": "GrowthMates", "title": "Research y scoring para cuentas objetivo", "industria": "Consultoria Growth", "location": "Buenos Aires, Argentina", "description": "Boutique de growth para startups que necesita automatizar research, scoring de cuentas y reportes para clientes.", "email": "hola@growthmates.io", "phone": "+54 11 3918-5006", "website": "https://growthmates-demo.io", "source_url": "https://growthmates-demo.io/playbooks", "score": 53, "opportunity": True, "tags": ["Interesado"], "note": "Score medio, pero buena oportunidad por afinidad comercial.", "search": "Automatizacion Comercial para Agencias B2B", "profile": "Consultor en Automatizacion Comercial"},
    {"company": "PagoVecino", "title": "Conciliaciones para comercios chicos", "industria": "Fintech", "location": "Cordoba, Argentina", "description": "Solucion de cobros digitales para comercios de barrio y profesionales independientes. Busca robustecer conciliaciones e integraciones.", "email": "tech@pagovecino.com.ar", "phone": "+54 351 601-4099", "website": "https://pagovecino-demo.com.ar", "source_url": "https://pagovecino-demo.com.ar/api", "score": 51, "opportunity": False, "tags": [], "note": "", "search": "Backend para Fintechs en Buenos Aires", "profile": "Desarrollador Backend Python"},
    {"company": "Centro Medico Las Lomas", "title": "Digitalizacion de turnos e historias clinicas", "industria": "Salud", "location": "Cordoba, Argentina", "description": "Centro medico privado con varias especialidades que busca ordenar turnos, seguimiento de pacientes y comunicacion administrativa.", "email": "operaciones@cmlaslomas.com.ar", "phone": "+54 351 428-1160", "website": "https://cmlaslomas-demo.com.ar", "source_url": "https://cmlaslomas-demo.com.ar/turnos", "score": 48, "opportunity": False, "tags": [], "note": "", "search": "MVPs No-Code para Startups LatAm", "profile": "Product Builder No-Code/Low-Code"},
    {"company": "Talentia HR", "title": "Scoring de candidatos y reportes", "industria": "Recursos Humanos", "location": "Cordoba, Argentina", "description": "Consultora de seleccion con foco IT que quiere mejorar scoring de candidatos y reportes para clientes.", "email": "direccion@talentiahr.com", "phone": "+54 351 590-1288", "website": "https://talentiahr-demo.com", "source_url": "https://talentiahr-demo.com/servicios-it", "score": 46, "opportunity": False, "tags": [], "note": "", "search": "Automatizacion Comercial para Agencias B2B", "profile": "Consultor en Automatizacion Comercial"},
    {"company": "CasaNova Deco", "title": "Automatizacion de consultas por WhatsApp", "industria": "Retail / Decoracion", "location": "Rosario, Argentina", "description": "Tienda de muebles y decoracion con alto volumen de consultas por WhatsApp y necesidad de automatizar respuestas.", "email": "ventas@casanovadeco.com", "phone": "+54 341 607-3310", "website": "https://casanovadeco-demo.com", "source_url": "https://casanovadeco-demo.com/contacto", "score": 43, "opportunity": False, "tags": [], "note": "", "search": "Automatizacion Comercial para Agencias B2B", "profile": "Consultor en Automatizacion Comercial"},
    {"company": "Circular Pack", "title": "Seguimiento comercial para packaging", "industria": "Packaging sustentable", "location": "Cordoba, Argentina", "description": "Pyme de envases reciclables para comercios gastronomicos. Quiere profesionalizar ventas y seguimiento de clientes.", "email": "comercial@circularpack.com.ar", "phone": "+54 351 633-5704", "website": "https://circularpack-demo.com.ar", "source_url": "https://circularpack-demo.com.ar/clientes", "score": 39, "opportunity": False, "tags": [], "note": "", "search": "Automatizacion Comercial para Agencias B2B", "profile": "Consultor en Automatizacion Comercial"},
    {"company": "Urbix Analytics", "title": "Analitica urbana para municipios", "industria": "Data / Smart Cities", "location": "Medellin, Colombia", "description": "Empresa de analitica urbana que procesa datos de movilidad y consumo para municipios y desarrolladoras.", "email": "contacto@urbixanalytics.co", "phone": "+57 604 581 2290", "website": "https://urbixanalytics-demo.co", "source_url": "https://urbixanalytics-demo.co/soluciones", "score": 36, "opportunity": False, "tags": [], "note": "", "search": "Backend para Fintechs en Buenos Aires", "profile": "Desarrollador Backend Python"},
    {"company": "VerdeClick", "title": "Marketplace sustentable", "industria": "Marketplace", "location": "Montevideo, Uruguay", "description": "Marketplace de productos sustentables para hogares y oficinas. Necesita mejorar catalogo, pagos y seguimiento de proveedores.", "email": "operaciones@verdeclick.uy", "phone": "+598 2408 7194", "website": "https://verdeclick-demo.uy", "source_url": "https://verdeclick-demo.uy/marketplace", "score": 34, "opportunity": False, "tags": [], "note": "", "search": "Integraciones Backend para E-commerce", "profile": "Desarrollador Backend Python"},
    {"company": "Fabrica360", "title": "Digitalizacion de pedidos industriales", "industria": "Industria / Manufactura", "location": "San Nicolas, Argentina", "description": "Empresa manufacturera que busca digitalizar pedidos, control de produccion y reportes comerciales.", "email": "sistemas@fabrica360.com.ar", "phone": "+54 336 445-9281", "website": "https://fabrica360-demo.com.ar", "source_url": "https://fabrica360-demo.com.ar/operaciones", "score": 29, "opportunity": False, "tags": [], "note": "", "search": "MVPs No-Code para Startups LatAm", "profile": "Product Builder No-Code/Low-Code"},
    {"company": "MediTurnos", "title": "Agenda online para consultorios chicos", "industria": "Salud digital", "location": "Tucuman, Argentina", "description": "Sistema basico de turnos para consultorios independientes con pocas integraciones disponibles.", "email": "info@mediturnos-demo.com.ar", "phone": "+54 381 489-2201", "website": "https://mediturnos-demo.com.ar", "source_url": "https://mediturnos-demo.com.ar/precios", "score": 24, "opportunity": False, "tags": [], "note": "", "search": "MVPs No-Code para Startups LatAm", "profile": "Product Builder No-Code/Low-Code"},
    {"company": "EcoFerias", "title": "Gestion simple para ferias locales", "industria": "Eventos / Retail", "location": "Mendoza, Argentina", "description": "Organizacion de ferias locales que busca ordenar inscripciones, pagos manuales y comunicacion con expositores.", "email": "contacto@ecoferias-demo.com.ar", "phone": "+54 261 455-0834", "website": "https://ecoferias-demo.com.ar", "source_url": "https://ecoferias-demo.com.ar/expositores", "score": 21, "opportunity": False, "tags": [], "note": "", "search": "MVPs No-Code para Startups LatAm", "profile": "Product Builder No-Code/Low-Code"},
    {"company": "BlogVentasPro", "title": "Blog de consejos comerciales", "industria": "Contenido / Marketing", "location": "Remoto", "description": "Sitio de contenidos sobre ventas B2B con recursos descargables, pero sin senales claras de contratacion o necesidad tecnica.", "email": "hola@blogventaspro-demo.com", "phone": "+54 11 3000-1020", "website": "https://blogventaspro-demo.com", "source_url": "https://blogventaspro-demo.com/recursos", "score": 18, "opportunity": False, "tags": [], "note": "", "search": "Automatizacion Comercial para Agencias B2B", "profile": "Consultor en Automatizacion Comercial"},
]


def _clean_phone(phone: str) -> str:
    """Quita el `=` inicial (artefacto de Google Sheets) y espacios."""
    return (phone or "").lstrip("=").strip()


def _ensure_profile(*, user, title, skills, description):
    existing = ProfessionalProfile.objects.filter(user=user, title=title).first()
    if existing:
        return existing
    return profile_create(user=user, title=title, skill_names=skills, description=description)


def _ensure_config(*, user, profile, search):
    existing = ScraperConfig.objects.filter(user=user, name=search["name"]).first()
    if existing:
        return existing
    config = scraper_config_create(
        user=user,
        profile_id=profile.id,
        name=search["name"],
        keywords=search["keywords"],
        location=search["location"],
        industries=search["industries"],
        company_area=search["company_area"],
        language="es",
        search_type=ScraperConfig.SearchType.WEB,
        role=search["role"],
        match_level=75,
        min_match_score=55.0,
        limit=search["limit"],
    )
    config.last_run_at = timezone.now() - timedelta(days=1)
    config.save(update_fields=["last_run_at"])
    return config


@transaction.atomic
def seed_demo_data(*, fresh: bool = False) -> dict:
    """Siembra la cuenta demo (Martin Alvarez) con la data real. Idempotente."""
    if fresh:
        _wipe_demo_data()

    existing = User.objects.filter(username=STAFF_USERNAME).first()
    if existing and JobResult.objects.filter(profile__user=existing).exists():
        return {"status": "already_seeded", "detail": "Usá fresh=True para resetear."}

    now = timezone.now()

    # Usuario demo
    user = existing
    if not user:
        user = user_create(
            email=STAFF_EMAIL,
            username=STAFF_USERNAME,
            password=DEMO_PASSWORD,
            first_name=DEMO_FIRST_NAME,
            last_name=DEMO_LAST_NAME,
            bio="Freelance backend & automatizacion. Cuenta demo de Gandi.",
        )
    user.first_name = DEMO_FIRST_NAME
    user.last_name = DEMO_LAST_NAME
    user.is_staff = True
    user.credits = DEMO_CREDITS
    user.save(update_fields=["first_name", "last_name", "is_staff", "credits"])

    # Perfiles y búsquedas (resueltas por nombre)
    profiles_by_title = {
        p["title"]: _ensure_profile(user=user, title=p["title"], skills=p["skills"], description=p["description"])
        for p in PROFILES
    }
    configs_by_name = {}
    for s in SEARCHES:
        profile = profiles_by_title[s["profile"]]  # KeyError si el nombre no matchea → falla ruidosa
        configs_by_name[s["name"]] = _ensure_config(user=user, profile=profile, search=s)

    # Leads (JobResult) + tags + notas, resolviendo FKs por nombre
    unmatched = []
    created = 0
    for lead in LEADS:
        config = configs_by_name.get(lead["search"])
        profile = profiles_by_title.get(lead["profile"])
        if config is None or profile is None:
            unmatched.append({"company": lead["company"], "search": lead["search"], "profile": lead["profile"]})
            continue

        jr = job_result_create(
            profile=profile,
            title=lead["title"],
            company=lead["company"],
            location=lead["location"],
            description=lead["description"],
            source_url=lead["source_url"],
            match_score=float(lead["score"]),
            match_justification="",
            contact_phone=_clean_phone(lead["phone"]),
            contact_email=lead["email"],
            contact_website=lead["website"],
            contact_address="",
            scraper_config=config,
            metadata={"industria": lead["industria"]},
        )
        if jr is None:  # dedup por source_url (re-run parcial)
            continue
        created += 1

        if lead["opportunity"]:
            jr.is_opportunity = True
            jr.is_saved = True
            jr.save(update_fields=["is_opportunity", "is_saved"])
            if lead["tags"]:
                job_result_bulk_tag(user=user, job_ids=[jr.id], tag_names=lead["tags"])
        if lead["note"].strip():
            job_result_note_create(user=user, job_id=jr.id, content=lead["note"].strip())

    if unmatched:
        # Asociación por nombre no resuelta: no debería pasar con la data provista.
        raise ValueError(f"[seed_demo] Leads con búsqueda/perfil inexistente: {unmatched}")

    # Portfolio (tecnologias -> se anexan a la descripcion; el modelo no tiene ese campo)
    for proj in PORTFOLIO:
        if user.portfolio_projects.filter(title=proj["title"]).exists():
            continue
        description = proj["description"]
        if proj.get("technologies"):
            description = f"{description}\n\nTecnologías: {', '.join(proj['technologies'])}"
        create_portfolio_project(user=user, title=proj["title"], description=description, url=proj["url"])

    # ScrapingJobs sintéticos (Sofía no proveyó ejecuciones): 1 COMPLETED por búsqueda,
    # con ScrapingResult derivados de los leads reales de esa búsqueda → dashboard/executions coherentes.
    _seed_scraping_jobs(configs_by_name=configs_by_name, now=now)

    # Notificaciones (cosméticas)
    if not user.notifications.exists():
        Notification.objects.bulk_create([
            Notification(user=user, message="Tu búsqueda 'Backend para Fintechs en Buenos Aires' encontró nuevas oportunidades.", level="SUCCESS"),
            Notification(user=user, message="Revisá los leads de 'Automatizacion Comercial para Agencias B2B'.", level="INFO", is_read=True),
            Notification(user=user, message="Quedan pocos créditos en tu cuenta.", level="WARNING"),
        ])

    return {
        "status": "seeded",
        "user": {"username": STAFF_USERNAME, "password": DEMO_PASSWORD, "name": f"{DEMO_FIRST_NAME} {DEMO_LAST_NAME}", "is_staff": True, "credits": user.credits},
        "job_results": JobResult.objects.filter(profile__user=user).count(),
        "opportunities": JobResult.objects.filter(profile__user=user, is_opportunity=True).count(),
        "profiles": ProfessionalProfile.objects.filter(user=user).count(),
        "configs": ScraperConfig.objects.filter(user=user).count(),
        "portfolio": PortfolioProject.objects.filter(user=user).count(),
        "scraping_jobs": ScrapingJob.objects.filter(config__user=user).count(),
    }


def _seed_scraping_jobs(*, configs_by_name, now) -> None:
    """1 ScrapingJob COMPLETED por búsqueda + ScrapingResult derivados de sus leads reales."""
    leads_by_search = {}
    for lead in LEADS:
        leads_by_search.setdefault(lead["search"], []).append(lead)

    for offset, (name, config) in enumerate(configs_by_name.items()):
        group = leads_by_search.get(name, [])
        opps = sum(1 for lead in group if lead["opportunity"])
        job = ScrapingJob.objects.create(
            config=config,
            status=ScrapingJob.Status.COMPLETED,
            started_at=now - timedelta(hours=offset + 2),
            completed_at=now - timedelta(hours=offset),
            optimized_query=f"{config.role} {config.keywords}".strip(),
            optimized_queries=[f"{config.role} {config.keywords}".strip()],
            requests_needed=len(group),
            ai_calls_made=max(1, (len(group) + 9) // 10),
            credits_spent=opps,
        )
        ScrapingResult.objects.bulk_create([
            ScrapingResult(
                job=job,
                name=lead["company"],
                title=lead["title"],
                company=lead["company"],
                location=lead["location"],
                description=lead["description"],
                snippet=lead["description"][:200],
                source_url=lead["source_url"],
                email=lead["email"],
                phone=_clean_phone(lead["phone"]),
                website=lead["website"],
                metadata={"industria": lead["industria"]},
            )
            for lead in group
        ])


# ── Reset ────────────────────────────────────────────────────────────────────
def _wipe_demo_data() -> dict:
    """Borra tokens + TODOS los datos de la cuenta demo, hijo→padre. Conserva la fila User."""
    users = User.objects.filter(username__in=DEMO_USERNAMES)
    counts = {}
    counts["tokens"] = Token.objects.filter(user__in=users).delete()[0]
    counts["job_result_notes"] = JobResultNote.objects.filter(job_result__profile__user__in=users).delete()[0]
    counts["job_results"] = JobResult.objects.filter(profile__user__in=users).delete()[0]
    counts["scraping_results"] = ScrapingResult.objects.filter(job__config__user__in=users).delete()[0]
    counts["scraping_jobs"] = ScrapingJob.objects.filter(config__user__in=users).delete()[0]
    counts["scraper_configs"] = ScraperConfig.objects.filter(user__in=users).delete()[0]
    counts["opportunity_tags"] = OpportunityTag.objects.filter(user__in=users).delete()[0]
    counts["profiles"] = ProfessionalProfile.objects.filter(user__in=users).delete()[0]
    counts["portfolio_projects"] = PortfolioProject.objects.filter(user__in=users).delete()[0]
    counts["notifications"] = Notification.objects.filter(user__in=users).delete()[0]
    return counts


@transaction.atomic
def reset_demo_data() -> dict:
    """Borra token + datos de la cuenta demo y re-siembra el estado original."""
    wiped = _wipe_demo_data()
    result = seed_demo_data(fresh=False)
    return {"status": "reset", "wiped": wiped, "seed": result}
