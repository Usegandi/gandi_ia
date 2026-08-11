from typing import Any, Dict, Type, TypeVar
from django.db import transaction
from django.core.exceptions import ValidationError

class BaseService:
    model: Any  # Base Model Type

    @transaction.atomic
    def create(self, **kwargs: Any) -> Any:
        instance = self.model(**kwargs)
        instance.full_clean()
        instance.save()
        return instance

    @transaction.atomic
    def update(self, instance: Any, **kwargs: Any) -> Any:
        for attr, value in kwargs.items():
            setattr(instance, attr, value)
        instance.full_clean()
        instance.save()
        return instance

    @transaction.atomic
    def delete(self, instance: Any) -> None:
        instance.is_active = False
        instance.save()
