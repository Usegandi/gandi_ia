import logging
from django.db import transaction
from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)
User = get_user_model()


def user_has_sufficient_credits(*, user: User, amount: int = 1) -> bool:
    """Returns True when the user has at least the requested credit balance."""
    if amount <= 0:
        return True
    user.refresh_from_db(fields=['credits'])
    return user.credits >= amount


@transaction.atomic
def add_user_credits(*, user: User, amount: int, reason: str) -> User:
    """
    Adds a specified amount of credits to a user's account.
    
    Args:
        user: The user instance to update.
        amount: The number of credits to add (must be positive).
        reason: The reason for adding credits (used for logging).
    """
    if amount <= 0:
        raise ValidationError("Amount of credits to add must be positive.")
        
    user.refresh_from_db()
    user.credits += amount
    user.save(update_fields=['credits'])
    
    logger.info(f"[CREDIT SERVICE] Added {amount} credits to user '{user.username}'. Reason: {reason}. New balance: {user.credits}")
    return user

@transaction.atomic
def deduct_user_credits(*, user: User, amount: int, reason: str) -> User:
    """
    Deducts a specified amount of credits from a user's account.
    
    Args:
        user: The user instance to update.
        amount: The number of credits to deduct (must be positive).
        reason: The reason for deducting credits.
        
    Raises:
        ValidationError: If user does not have enough credits or if amount is invalid.
    """
    if amount <= 0:
        raise ValidationError("Amount of credits to deduct must be positive.")
        
    user.refresh_from_db()
    if user.credits < amount:
        raise ValidationError(f"Insufficient credits. Required: {amount}, Available: {user.credits}")
        
    user.credits -= amount
    user.save(update_fields=['credits'])
    
    logger.info(f"[CREDIT SERVICE] Deducted {amount} credits from user '{user.username}'. Reason: {reason}. New balance: {user.credits}")
    return user
