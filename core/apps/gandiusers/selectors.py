from django.contrib.auth import get_user_model
from typing import Optional

User = get_user_model()

def user_get_by_id(*, user_id: int) -> Optional[User]:
    """
    Retrieves a user by ID.
    """
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        return None

def user_get_by_email(*, email: str) -> Optional[User]:
    """
    Retrieves a user by email.
    """
    try:
        return User.objects.get(email=email)
    except User.DoesNotExist:
        return None
