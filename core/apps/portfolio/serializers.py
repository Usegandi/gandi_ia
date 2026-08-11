from rest_framework import serializers
from .models import PortfolioProject

class PortfolioProjectSerializer(serializers.ModelSerializer):
    """Serializer para proyectos del portfolio con campos limpios."""

    class Meta:
        model = PortfolioProject
        fields = ['id', 'user', 'title', 'description', 'url', 'cover_file', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def validate_title(self, value):
        if len(value) < 3:
            raise serializers.ValidationError("El título debe tener al menos 3 caracteres.")
        return value
