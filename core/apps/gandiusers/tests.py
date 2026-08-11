from django.test import TestCase
from apps.gandiusers.services import user_create
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError

User = get_user_model()

class UserServicesTests(TestCase):
    def test_user_create_success(self):
        user = user_create(
            email="test@example.com",
            username="testuser",
            password="password123",
            first_name="Test",
            last_name="User"
        )
        self.assertEqual(user.email, "test@example.com")
        self.assertEqual(user.username, "testuser")
        self.assertTrue(user.check_password("password123"))

    def test_user_create_duplicate_email(self):
        user_create(
            email="test@example.com",
            username="testuser1",
            password="password123"
        )
        with self.assertRaises(ValidationError):
            user_create(
                email="test@example.com",
                username="testuser2",
                password="password123"
            )
from django.urls import reverse
from django.test import TestCase, Client
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework.authtoken.models import Token

class MeApiIntegrationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = user_create(
            email="me@example.com",
            username="meuser",
            password="password123",
            first_name="Me",
            last_name="User",
            bio="My bio"
        )
        self.token, _ = Token.objects.get_or_create(user=self.user)
        self.url = reverse('me')
        self.auth_headers = {'HTTP_AUTHORIZATION': f'Token {self.token.key}'}

    def test_me_api_unauthenticated(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_me_api_success(self):
        response = self.client.get(self.url, **self.auth_headers)
        
        if response.status_code != 200:
            print(f"DEBUG: Response status: {response.status_code}")
            print(f"DEBUG: Response content: {response.content}")
            
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        
        self.assertEqual(data['username'], "meuser")
        self.assertEqual(data['email'], "me@example.com")
        self.assertEqual(data['first_name'], "Me")
        self.assertEqual(data['last_name'], "User")
        self.assertEqual(data['bio'], "My bio")
        self.assertIn('date_joined', data)
        self.assertIn('avatar_url', data)
        self.assertIsNone(data['avatar_url'])

    def test_me_api_patch_avatar(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        from PIL import Image
        import io

        image = Image.new('RGB', (64, 64), color='red')
        buffer = io.BytesIO()
        image.save(buffer, format='JPEG')
        buffer.seek(0)
        upload = SimpleUploadedFile('avatar.jpg', buffer.read(), content_type='image/jpeg')

        response = self.client.patch(
            self.url,
            {'avatar': upload},
            format='multipart',
            **self.auth_headers,
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsNotNone(response.json()['avatar_url'])
        self.user.refresh_from_db()
        self.assertTrue(self.user.avatar)

from apps.gandiusers.serializers import LoginSerializer

class LoginSerializerTests(TestCase):
    def setUp(self):
        self.user = user_create(
            email="login@example.com",
            username="loginuser",
            password="password123"
        )

    def test_login_serializer_success_with_username(self):
        data = {"username": "loginuser", "password": "password123"}
        serializer = LoginSerializer(data=data)
        self.assertTrue(serializer.is_valid())
        self.assertEqual(serializer.validated_data['user'], self.user)

    def test_login_serializer_success_with_email(self):
        data = {"username": "login@example.com", "password": "password123"}
        serializer = LoginSerializer(data=data)
        self.assertTrue(serializer.is_valid())
        self.assertEqual(serializer.validated_data['user'], self.user)

    def test_login_serializer_invalid_credentials(self):
        data = {"username": "loginuser", "password": "wrongpassword"}
        serializer = LoginSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn("Unable to log in", str(serializer.errors['non_field_errors']))

class LoginApiIntegrationTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.user = user_create(
            email="login@example.com",
            username="loginuser",
            password="password123"
        )
        self.url = reverse('login')

    def test_login_success(self):
        data = {
            "username": "loginuser",
            "password": "password123"
        }
        response = self.client.post(self.url, data=data, content_type='application/json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.json())
        self.assertIn('user', response.json())

    def test_login_with_email_success(self):
        data = {
            "username": "login@example.com",
            "password": "password123"
        }
        response = self.client.post(self.url, data=data, content_type='application/json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.json())

    def test_login_invalid_credentials(self):
        data = {
            "username": "loginuser",
            "password": "wrongpassword"
        }
        response = self.client.post(self.url, data=data, content_type='application/json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_missing_fields(self):
        data = {
            "username": "loginuser"
        }
        response = self.client.post(self.url, data=data, content_type='application/json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

class UserCreditServicesTests(TestCase):
    def setUp(self):
        self.user = user_create(
            email="credits@example.com",
            username="credituser",
            password="password123"
        )

    def test_default_credits(self):
        """Verify that a newly created user has 100 credits by default."""
        self.assertEqual(self.user.credits, 100)

    def test_add_credits_success(self):
        """Verify that add_user_credits correctly increases the credits balance."""
        from apps.gandiusers.services.credit_service import add_user_credits
        updated_user = add_user_credits(user=self.user, amount=50, reason="Test bonus")
        self.assertEqual(updated_user.credits, 150)
        
        # Reload and check database state
        self.user.refresh_from_db()
        self.assertEqual(self.user.credits, 150)

    def test_add_credits_invalid_amount(self):
        """Verify that adding an invalid amount raises ValidationError."""
        from apps.gandiusers.services.credit_service import add_user_credits
        with self.assertRaises(ValidationError):
            add_user_credits(user=self.user, amount=-10, reason="Negative credits")
        with self.assertRaises(ValidationError):
            add_user_credits(user=self.user, amount=0, reason="Zero credits")

    def test_deduct_credits_success(self):
        """Verify that deduct_user_credits correctly decreases the credits balance."""
        from apps.gandiusers.services.credit_service import deduct_user_credits
        updated_user = deduct_user_credits(user=self.user, amount=40, reason="Test deduction")
        self.assertEqual(updated_user.credits, 60)
        
        self.user.refresh_from_db()
        self.assertEqual(self.user.credits, 60)

    def test_deduct_credits_insufficient_balance(self):
        """Verify that deducting more credits than available raises ValidationError."""
        from apps.gandiusers.services.credit_service import deduct_user_credits
        with self.assertRaises(ValidationError):
            deduct_user_credits(user=self.user, amount=150, reason="Excessive deduction")

    def test_deduct_credits_invalid_amount(self):
        """Verify that deducting an invalid amount raises ValidationError."""
        from apps.gandiusers.services.credit_service import deduct_user_credits
        with self.assertRaises(ValidationError):
            deduct_user_credits(user=self.user, amount=-5, reason="Negative deduction")
        with self.assertRaises(ValidationError):
            deduct_user_credits(user=self.user, amount=0, reason="Zero deduction")

    def test_user_has_sufficient_credits(self):
        from apps.gandiusers.services.credit_service import user_has_sufficient_credits

        self.assertTrue(user_has_sufficient_credits(user=self.user, amount=1))
        self.assertTrue(user_has_sufficient_credits(user=self.user, amount=100))
        self.assertFalse(user_has_sufficient_credits(user=self.user, amount=101))

        self.user.credits = 0
        self.user.save(update_fields=['credits'])
        self.assertFalse(user_has_sufficient_credits(user=self.user, amount=1))

