from django.contrib.auth import get_user_model
from django.db import transaction

User = get_user_model()

@transaction.atomic
def user_create(
    *,
    email: str,
    username: str,
    password: str,
    first_name: str = "",
    last_name: str = "",
    bio: str = ""
) -> User:
    """
    Creates a new user.
    """
    from apps.platform.selectors import platform_config_get
    from apps.platform.utils import resolve_plan_credits

    platform = platform_config_get()
    initial_credits = resolve_plan_credits(platform.plan_credits)["free"]
    user = User(
        email=email,
        username=username,
        first_name=first_name,
        last_name=last_name,
        bio=bio,
        credits=initial_credits,
    )
    user.set_password(password)
    user.full_clean()
    user.save()

    return user


def user_update_profile(
    *,
    user,
    data: dict | None = None,
    avatar=None,
    remove_avatar: bool = False,
):
    """Updates the authenticated user's profile fields and optional avatar."""
    data = data or {}
    for field in ("first_name", "last_name", "bio"):
        if field in data:
            setattr(user, field, data[field])

    if remove_avatar and user.avatar:
        user.avatar.delete(save=False)
        user.avatar = None
    elif avatar is not None:
        if user.avatar:
            user.avatar.delete(save=False)
        user.avatar = avatar

    user.full_clean()
    user.save()
    return user
