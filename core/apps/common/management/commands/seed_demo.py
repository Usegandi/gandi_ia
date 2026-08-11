"""
seed_demo — Puebla la base con los datos de DEMO (wrapper de apps.common.demo).

  python manage.py seed_demo          # idempotente: si ya hay datos, no hace nada
  python manage.py seed_demo --fresh  # borra la cuenta demo y re-siembra
"""
from django.core.management.base import BaseCommand

from apps.common.demo import DEMO_PASSWORD, STAFF_USERNAME, seed_demo_data


class Command(BaseCommand):
    help = "Puebla la base con los datos de demo (idempotente; --fresh para resetear)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--fresh",
            action="store_true",
            help="Borra los datos de la cuenta demo (tokens incluidos) antes de sembrar.",
        )

    def handle(self, *args, **options):
        result = seed_demo_data(fresh=options["fresh"])

        if result.get("status") == "already_seeded":
            self.stdout.write(self.style.SUCCESS(
                "[seed_demo] Ya hay datos para la cuenta demo. Usá --fresh para resetear. No se hizo nada."
            ))
            return

        u = result["user"]
        self.stdout.write(self.style.SUCCESS("[seed_demo] Listo."))
        self.stdout.write(f"  usuario : {STAFF_USERNAME} / {DEMO_PASSWORD}  ({u['name']}, is_staff={u['is_staff']}, credits={u['credits']})")
        self.stdout.write(f"  JobResults  : {result['job_results']} (oportunidades: {result['opportunities']})")
        self.stdout.write(f"  Perfiles    : {result['profiles']}")
        self.stdout.write(f"  Búsquedas   : {result['configs']}")
        self.stdout.write(f"  Portfolio   : {result['portfolio']}")
        self.stdout.write(f"  ScrapingJobs: {result['scraping_jobs']}")
