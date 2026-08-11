from rest_framework import serializers
from django.contrib.auth import get_user_model, authenticate

User = get_user_model()

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'bio']

import logging

logger = logging.getLogger('apps')

class UserSerializer(serializers.ModelSerializer):
    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'bio',
            'credits', 'date_joined', 'is_staff', 'avatar_url',
        ]

    def get_avatar_url(self, obj):
        if not obj.avatar:
            return None
        request = self.context.get('request')
        url = obj.avatar.url
        if request is not None:
            return request.build_absolute_uri(url)
        return url


class MeUpdateSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    bio = serializers.CharField(max_length=500, required=False, allow_blank=True)
    remove_avatar = serializers.BooleanField(required=False, default=False)

class LoginSerializer(serializers.Serializer):
    """
    Serializer to handle user login.
    Accepts 'username' which can be an email or a username.
    """
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        username = data.get('username')
        password = data.get('password')
        request = self.context.get('request')

        if not username or not password:
            logger.warning("Login failed: Missing username or password")
            raise serializers.ValidationError("Must include both 'username' and 'password'.")

        user = authenticate(request=request, username=username, password=password)

        if not user:
            logger.warning(f"Login failed: Authentication failed for user '{username}'")
            raise serializers.ValidationError("Unable to log in with provided credentials.")

        if not user.is_active:
            logger.warning(f"Login failed: User '{username}' is inactive")
            raise serializers.ValidationError("User account is disabled.")

        data['user'] = user
        return data