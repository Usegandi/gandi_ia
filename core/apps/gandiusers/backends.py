from django.contrib.auth.backends import ModelBackend
from django.contrib.auth import get_user_model
from django.db.models import Q

User = get_user_model()

import logging

logger = logging.getLogger('apps')

class EmailOrUsernameModelBackend(ModelBackend):
    """
    Custom authentication backend that allows users to log in using either
    their username or their email address.
    """
    def authenticate(self, request, username=None, password=None, **kwargs):
        if username is None:
            username = kwargs.get(User.USERNAME_FIELD)

        try:
            # Look for user with matching username OR email
            user = User.objects.get(Q(username__iexact=username) | Q(email__iexact=username))
            logger.info(f"Auth: Found user matching '{username}'")
        except User.DoesNotExist:
            logger.warning(f"Auth: No user found matching '{username}'")
            User().set_password(password)
            return None
        except User.MultipleObjectsReturned:
            logger.warning(f"Auth: Multiple users found matching '{username}'")
            user = User.objects.filter(Q(username__iexact=username) | Q(email__iexact=username)).order_by('id').first()

        if user.check_password(password):
            if self.user_can_authenticate(user):
                logger.info(f"Auth: Success for user '{user.username}'")
                return user
            else:
                logger.warning(f"Auth: User '{user.username}' cannot authenticate (inactive?)")
        else:
            logger.warning(f"Auth: Wrong password for user '{user.username}'")
            
        return None
