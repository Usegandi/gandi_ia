from rest_framework import status, views
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework.authtoken.models import Token
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from apps.gandiusers.services import user_create, user_update_profile
from apps.gandiusers.serializers import (
    UserRegistrationSerializer,
    UserSerializer,
    LoginSerializer,
    MeUpdateSerializer,
)
from apps.gandiusers.selectors import user_get_by_id

import logging

logger = logging.getLogger('apps')

class LoginApi(views.APIView):
    """
    API endpoint that accepts credentials and returns a token.
    Bypasses CSRF as it uses token-based authentication.
    """
    permission_classes = [AllowAny]
    authentication_classes = ()

    def post(self, request, *args, **kwargs):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        if not serializer.is_valid():
            logger.warning(f"Login API validation failed: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)

        return Response({
            'token': token.key,
            'user': UserSerializer(user, context={'request': request}).data
        })

class RegistrationApi(views.APIView):
    """
    API endpoint for user registration.
    Bypasses CSRF as it doesn't require session authentication.
    """
    permission_classes = [AllowAny]
    authentication_classes = ()

    class InputSerializer(UserRegistrationSerializer):
        pass

    def post(self, request):
        serializer = self.InputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = user_create(**serializer.validated_data)

        return Response(
            UserSerializer(user, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )

class MeApi(views.APIView):
    """Returns and updates the current authenticated user's profile."""
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        user = user_get_by_id(user_id=request.user.id)
        if not user:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

        return Response(UserSerializer(user, context={'request': request}).data)

    def patch(self, request):
        serializer = MeUpdateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        validated = serializer.validated_data

        remove_avatar = validated.pop('remove_avatar', False)
        user = user_update_profile(
            user=request.user,
            data=validated,
            avatar=request.FILES.get('avatar'),
            remove_avatar=remove_avatar,
        )
        return Response(UserSerializer(user, context={'request': request}).data)
