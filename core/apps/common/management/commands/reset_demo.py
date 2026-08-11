"""
reset_demo — Resetea la cuenta demo a su estado sembrado original.

Lo corremos NOSOTROS desde adentro (NO es endpoint público, no lo dispara el cliente):

  python manage.py reset_demo

Efecto (atómico):
  1. Borra el/los Token de la(s) cuenta(s) demo → el cliente anterior queda deslogueado
     (401 en su próxima request).
  2. Borra TODOS los datos colgados de la cuenta demo (JobResult+notas+tags, ScrapingJob,
     ScrapingResult, ScraperConfig, ProfessionalProfile+skills, PortfolioProject, Notification).
  3. Re-siembra el estado original (reusa la lógica de seed_demo).

Tras el reset, la cuenta demo queda EXACTAMENTE como recién sembrada.
"""
from django.core.management.base import BaseCommand

from apps.common.demo import reset_demo_data


class Command(BaseCommand):
    help = "Resetea la cuenta demo: borra tokens + datos y re-siembra el estado original."

    def handle(self, *args, **options):
        result = reset_demo_data()

        wiped = result["wiped"]
        self.stdout.write(self.style.WARNING("[reset_demo] Datos borrados:"))
        for key, count in wiped.items():
            self.stdout.write(f"    - {key}: {count}")

        seed = result["seed"]
        self.stdout.write(self.style.SUCCESS("[reset_demo] Re-siembra completa."))
        self.stdout.write(f"    JobResults  : {seed.get('job_results', 'n/a')} "
                          f"(oportunidades: {seed.get('opportunities', 'n/a')})")
        self.stdout.write(f"    Perfiles    : {seed.get('profiles', 'n/a')} · "
                          f"Búsquedas: {seed.get('configs', 'n/a')} · "
                          f"Portfolio: {seed.get('portfolio', 'n/a')} · "
                          f"ScrapingJobs: {seed.get('scraping_jobs', 'n/a')}")
        self.stdout.write(self.style.SUCCESS("[reset_demo] La cuenta demo quedó como recién sembrada."))
