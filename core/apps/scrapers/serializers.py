from rest_framework import serializers
from apps.scrapers.models import (
    ScraperConfig,
    ScrapingJob,
    ScrapingResult,
    ScrapingLog,
    ExternalServiceCall,
)

class ScraperConfigSerializer(serializers.ModelSerializer):
    profile_title = serializers.CharField(source='profile.title', read_only=True)
    profile_id = serializers.IntegerField()
    results_count = serializers.IntegerField(read_only=True, required=False)

    class Meta:
        model = ScraperConfig
        fields = (
            'id',
            'name',
            'profile_id',
            'profile_title',
            'keywords',
            'location',
            'industries',
            'company_area',
            'company_size',
            'language',
            'role',
            'match_level',
            'min_match_score',
            'search_type',
            'target_entity_type',
            'limit',
            'is_draft',
            'is_archived',
            'is_active',
            'results_count',
            'last_run_at',
            'created_at',
            'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'last_run_at', 'profile_title', 'is_draft', 'is_archived', 'results_count')


class ScraperConfigUpdateSerializer(serializers.ModelSerializer):
    profile_id = serializers.IntegerField(required=False)

    class Meta:
        model = ScraperConfig
        fields = (
            'profile_id',
            'name',
            'keywords',
            'location',
            'industries',
            'company_area',
            'company_size',
            'language',
            'role',
            'match_level',
            'min_match_score',
            'search_type',
            'target_entity_type',
            'limit',
            'is_active'
        )

class ScrapingJobSearchConfigSerializer(serializers.ModelSerializer):
    """Read-only snapshot of the config linked to a scraping job."""
    profile_title = serializers.CharField(source='profile.title', read_only=True)
    profile_skills = serializers.SerializerMethodField()
    search_type_label = serializers.CharField(source='get_search_type_display', read_only=True)

    class Meta:
        model = ScraperConfig
        fields = (
            'id',
            'name',
            'profile_title',
            'profile_skills',
            'role',
            'keywords',
            'location',
            'industries',
            'company_area',
            'company_size',
            'language',
            'search_type',
            'search_type_label',
            'target_entity_type',
            'match_level',
            'min_match_score',
            'limit',
        )

    def get_profile_skills(self, obj) -> list[str]:
        if not hasattr(obj, 'profile') or obj.profile is None:
            return []
        return list(obj.profile.skills.values_list('name', flat=True)[:20])


class ScrapingJobSerializer(serializers.ModelSerializer):
    config_name = serializers.CharField(source='config.name', read_only=True)
    profile_title = serializers.CharField(source='config.profile.title', read_only=True)
    role = serializers.CharField(source='config.role', read_only=True)
    keywords = serializers.CharField(source='config.keywords', read_only=True)
    results_count = serializers.SerializerMethodField()
    search_config = serializers.SerializerMethodField()

    class Meta:
        model = ScrapingJob
        fields = (
            'id',
            'config',
            'config_name',
            'profile_title',
            'role',
            'keywords',
            'optimized_query',
            'optimized_queries',
            'search_config',
            'status',
            'started_at',
            'completed_at',
            'error_message',
            'requests_needed',
            'ai_calls_made',
            'credits_spent',
            'results_count',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def get_results_count(self, obj) -> int:
        if hasattr(obj, 'results_count'):
            return obj.results_count
        return obj.items.count()

    def get_search_config(self, obj) -> dict | None:
        request = self.context.get('request')
        if not request or not getattr(request.user, 'is_staff', False):
            return None
        return ScrapingJobSearchConfigSerializer(obj.config, context=self.context).data


class ScrapingResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScrapingResult
        fields = (
            'id',
            'job',
            'name',
            'title',
            'company',
            'location',
            'description',
            'snippet',
            'source_url',
            'address',
            'phone',
            'email',
            'website',
            'rating',
            'reviews_count',
            'latitude',
            'longitude',
            'metadata',
            'created_at'
        )
        read_only_fields = ('id', 'created_at')


class ScrapingLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScrapingLog
        fields = (
            'id',
            'job',
            'level',
            'message',
            'created_at'
        )
        read_only_fields = ('id', 'created_at')


class ExternalServiceCallSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExternalServiceCall
        fields = (
            'id',
            'provider',
            'operation',
            'status',
            'http_status',
            'duration_ms',
            'verbose_trace',
            'request_body',
            'response_body',
            'error_message',
            'created_at',
        )
        read_only_fields = fields
