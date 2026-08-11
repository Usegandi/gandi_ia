from django.contrib import admin
from .models import ProfessionalProfile, Skill, OpportunityTag, JobResult, JobResultNote

class SkillInline(admin.TabularInline):
    model = Skill
    extra = 1

@admin.register(ProfessionalProfile)
class ProfessionalProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'created_at', 'updated_at')
    search_fields = ('user__email', 'title')
    inlines = [SkillInline]

@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ('name', 'profile')
    search_fields = ('name', 'profile__user__email')

@admin.register(OpportunityTag)
class OpportunityTagAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'color')
    search_fields = ('name', 'user__email')

class JobResultNoteInline(admin.TabularInline):
    model = JobResultNote
    extra = 1

@admin.register(JobResult)
class JobResultAdmin(admin.ModelAdmin):
    list_display = ('title', 'company', 'profile', 'scraper_config', 'match_score', 'is_saved', 'is_opportunity', 'created_at')
    list_filter = ('scraper_config', 'is_saved', 'is_opportunity', 'created_at')
    search_fields = ('title', 'company', 'profile__user__email')
    inlines = [JobResultNoteInline]

@admin.register(JobResultNote)
class JobResultNoteAdmin(admin.ModelAdmin):
    list_display = ('job_result', 'created_at')
    search_fields = ('job_result__title', 'content')
