from rest_framework import status, views
from rest_framework.response import Response
from django.core.exceptions import ValidationError, ObjectDoesNotExist
from apps.scrapers.selectors import scraper_config_list, scraper_config_get_by_id
from apps.scrapers.services import scraper_config_create, scraper_config_update, scraper_config_delete
from apps.scrapers.serializers import ScraperConfigSerializer, ScraperConfigUpdateSerializer

class ScraperConfigListCreateApi(views.APIView):
    def get(self, request):
        for_results_filter = request.query_params.get('for_results_filter', '').lower() in ('1', 'true', 'yes')
        configs = scraper_config_list(user=request.user, for_results_filter=for_results_filter)
        serializer = ScraperConfigSerializer(configs, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ScraperConfigSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            config = scraper_config_create(
                user=request.user,
                profile_id=serializer.validated_data['profile_id'],
                name=serializer.validated_data['name'],
                keywords=serializer.validated_data['keywords'],
                location=serializer.validated_data.get('location', ""),
                industries=serializer.validated_data.get('industries', ""),
                company_area=serializer.validated_data.get('company_area', ""),
                language=serializer.validated_data.get('language', ""),
                search_type=serializer.validated_data.get('search_type', 'WEB'),
                role=serializer.validated_data.get('role', ""),
                match_level=serializer.validated_data.get('match_level', 90),
                min_match_score=serializer.validated_data.get('min_match_score', 55.0),
                limit=serializer.validated_data.get('limit', 25),
            )
        except ValidationError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(ScraperConfigSerializer(config).data, status=status.HTTP_201_CREATED)

class ScraperConfigDetailApi(views.APIView):
    def get(self, request, config_id):
        try:
            config = scraper_config_get_by_id(user=request.user, config_id=config_id)
        except ObjectDoesNotExist:
            return Response({"error": "Config not found"}, status=status.HTTP_404_NOT_FOUND)
            
        serializer = ScraperConfigSerializer(config)
        return Response(serializer.data)

    def patch(self, request, config_id):
        try:
            config = scraper_config_get_by_id(user=request.user, config_id=config_id)
        except ObjectDoesNotExist:
            return Response({"error": "Config not found"}, status=status.HTTP_404_NOT_FOUND)
            
        serializer = ScraperConfigUpdateSerializer(config, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        try:
            config = scraper_config_update(
                config=config,
                profile_id=serializer.validated_data.get('profile_id'),
                name=serializer.validated_data.get('name'),
                keywords=serializer.validated_data.get('keywords'),
                location=serializer.validated_data.get('location'),
                industries=serializer.validated_data.get('industries'),
                company_area=serializer.validated_data.get('company_area'),
                language=serializer.validated_data.get('language'),
                search_type=serializer.validated_data.get('search_type'),
                is_active=serializer.validated_data.get('is_active'),
                role=serializer.validated_data.get('role'),
                match_level=serializer.validated_data.get('match_level'),
                min_match_score=serializer.validated_data.get('min_match_score'),
                limit=serializer.validated_data.get('limit')
            )
        except ValidationError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(ScraperConfigSerializer(config).data)

    def delete(self, request, config_id):
        try:
            config = scraper_config_get_by_id(user=request.user, config_id=config_id)
        except ObjectDoesNotExist:
            return Response({"error": "Config not found"}, status=status.HTTP_404_NOT_FOUND)
            
        scraper_config_delete(config=config)
        return Response(status=status.HTTP_204_NO_CONTENT)
