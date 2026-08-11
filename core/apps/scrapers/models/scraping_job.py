import uuid
from django.db import models
from .config import ScraperConfig

class ScrapingJob(models.Model):
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        RUNNING = 'RUNNING', 'Running'
        COMPLETED = 'COMPLETED', 'Completed'
        FAILED = 'FAILED', 'Failed'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    config = models.ForeignKey(
        ScraperConfig,
        on_delete=models.CASCADE,
        related_name='jobs'
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True, null=True)
    optimized_query = models.TextField(blank=True, null=True, help_text="La consulta optimizada con dorks generada por Gemini")
    optimized_queries = models.JSONField(default=list, blank=True, help_text="Lista de consultas optimizadas ejecutadas en Google")
    requests_needed = models.PositiveIntegerField(default=0, help_text="Peticiones HTTP necesarias para obtener el resultado")
    ai_calls_made = models.PositiveIntegerField(default=0, help_text="Cantidad de llamados a la IA realizados")
    credits_spent = models.PositiveIntegerField(default=0, help_text="Créditos consumidos al guardar leads calificados")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Job {self.id} for Config {self.config_id} - {self.status}"
