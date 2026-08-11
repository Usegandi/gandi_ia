from django.urls import path
from apps.gandiusers.views import RegistrationApi, LoginApi, MeApi

urlpatterns = [
    path('register/', RegistrationApi.as_view(), name='register'),
    path('login/', LoginApi.as_view(), name='login'),
    path('me/', MeApi.as_view(), name='me'),
]
