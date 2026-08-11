from django.db import models
from django.conf import settings

class ProfessionalProfile(models.Model):
    """
    Model representing a user's professional profile/identity.
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='professional_profiles'
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Professional Profile"
        verbose_name_plural = "Professional Profiles"
        unique_together = ('user', 'title')

    def __str__(self):
        return f"{self.user.email} - {self.title}"


class Skill(models.Model):
    """
    Model representing a professional skill within a profile.
    """
    profile = models.ForeignKey(
        ProfessionalProfile,
        on_delete=models.CASCADE,
        related_name='skills'
    )
    name = models.CharField(max_length=100)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('profile', 'name')

    def __str__(self):
        return self.name


class OpportunityTag(models.Model):
    """
    Model representing a user-defined tag for opportunities.
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='opportunity_tags'
    )
    name = models.CharField(max_length=50)
    color = models.CharField(max_length=7, default="#6366f1") # Default indigo

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'name')

    def __str__(self):
        return self.name


class JobResult(models.Model):
    """
    Model representing a scraped job/freelance opportunity matched to a profile.
    """
    profile = models.ForeignKey(
        ProfessionalProfile,
        on_delete=models.CASCADE,
        related_name='job_results'
    )
    title = models.CharField(max_length=200)
    company = models.CharField(max_length=150, blank=True)
    location = models.CharField(max_length=150, blank=True)
    description = models.TextField()
    source_url = models.URLField(max_length=500)
    match_score = models.FloatField(default=0.0)
    match_justification = models.TextField(blank=True, default="")
    is_saved = models.BooleanField(default=False)
    is_opportunity = models.BooleanField(default=False)
    
    # Contact data for opportunities
    contact_phone = models.CharField(max_length=50, blank=True)
    contact_email = models.EmailField(blank=True)
    contact_website = models.URLField(max_length=500, blank=True)
    contact_address = models.CharField(max_length=255, blank=True)

    tags = models.ManyToManyField(OpportunityTag, blank=True, related_name='jobs')
    scraper_config = models.ForeignKey(
        'scrapers.ScraperConfig',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='job_results'
    )
    metadata = models.JSONField(default=dict, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.company}"


class JobResultNote(models.Model):
    """
    Model representing a note added to an opportunity/job result (CRM functionality).
    """
    job_result = models.ForeignKey(
        JobResult,
        on_delete=models.CASCADE,
        related_name='notes'
    )
    content = models.TextField()
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Note on {self.job_result.title} at {self.created_at}"
