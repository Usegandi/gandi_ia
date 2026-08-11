from rest_framework import serializers
from apps.profiles.models import ProfessionalProfile, Skill, JobResult, OpportunityTag, JobResultNote

class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ('id', 'name', 'created_at')

class ProfessionalProfileSerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)
    skill_names = serializers.ListField(
        child=serializers.CharField(max_length=100),
        write_only=True,
        required=True,
    )
    description = serializers.CharField(required=False, allow_blank=True, default="")

    class Meta:
        model = ProfessionalProfile
        fields = ('id', 'title', 'description', 'skills', 'skill_names', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate(self, attrs):
        is_create = self.instance is None
        description = attrs.get(
            'description',
            getattr(self.instance, 'description', '') if self.instance else '',
        )
        if not str(description or '').strip():
            if is_create or 'description' in attrs:
                raise serializers.ValidationError({'description': 'This field is required.'})
        return attrs

class OpportunityTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = OpportunityTag
        fields = ('id', 'name', 'color')

class JobResultSerializer(serializers.ModelSerializer):
    profile_title = serializers.CharField(source='profile.title', read_only=True)
    scraper_config_name = serializers.CharField(source='scraper_config.name', read_only=True)
    tags = OpportunityTagSerializer(many=True, read_only=True)
    
    class Meta:
        model = JobResult
        fields = (
            'id', 
            'profile', 
            'profile_title',
            'scraper_config',
            'scraper_config_name',
            'title', 
            'company', 
            'location', 
            'description', 
            'source_url', 
            'match_score', 
            'match_justification',
            'is_saved', 
            'is_opportunity',
            'contact_phone',
            'contact_email',
            'contact_website',
            'contact_address',
            'metadata',
            'tags',
            'created_at'
        )
        read_only_fields = ('id', 'created_at', 'match_score', 'match_justification', 'metadata')

class JobResultNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobResultNote
        fields = ('id', 'job_result', 'content', 'created_at', 'updated_at')
        read_only_fields = ('id', 'job_result', 'created_at', 'updated_at')
