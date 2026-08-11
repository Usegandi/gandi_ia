import json

from rest_framework import status, views
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response

from apps.platform.selectors import platform_config_public_dict
from apps.platform.serializers import PlatformConfigAdminSerializer
from apps.platform.services import platform_config_admin_dict, platform_config_update


class PlatformConfigPublicApi(views.APIView):
    permission_classes = [AllowAny]
    authentication_classes = ()

    def get(self, request):
        return Response(platform_config_public_dict(request=request))


def _admin_payload_from_request(request) -> dict:
    """Builds a plain dict from multipart/form data (QueryDict.copy() breaks nested JSON)."""
    payload = {key: request.data.get(key) for key in request.data}
    for field in ("scraper_defaults", "ui_texts", "plan_credits", "pagination", "gemini_settings"):
        value = payload.get(field)
        if isinstance(value, str):
            payload[field] = json.loads(value)
    return payload


class PlatformConfigAdminApi(views.APIView):
    permission_classes = [IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        return Response(platform_config_admin_dict(request=request))

    def patch(self, request):
        payload = _admin_payload_from_request(request)

        serializer = PlatformConfigAdminSerializer(data=payload, partial=True)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data

        config = platform_config_update(
            data=validated,
            logo=request.FILES.get("logo"),
            remove_logo=validated.get("remove_logo", False),
        )
        _ = config
        return Response(platform_config_admin_dict(request=request), status=status.HTTP_200_OK)
