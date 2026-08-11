from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    """
    Custom user model for Gandi.
    """
    # Any additional fields can go here
    email = models.EmailField(unique=True)
    bio = models.TextField(blank=True, max_length=500)
    credits = models.PositiveIntegerField(default=100, help_text="Créditos disponibles de la cuenta")
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True)
    debug_trace = models.BooleanField(
        default=False,
        help_text="Persist full external API payloads (including HTML) for debugging.",
    )
    
    REQUIRED_FIELDS = ['email']
    
    def __str__(self):
        return self.username
