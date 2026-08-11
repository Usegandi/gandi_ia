from django.db import transaction
from .models import PortfolioProject
import logging

logger = logging.getLogger(__name__)

def create_portfolio_project(*, user, title: str, description: str, url: str = None, cover_file = None) -> PortfolioProject:
    """
    Crea un nuevo proyecto en el portfolio asegurando operaciones atómicas.
    """
    with transaction.atomic():
        try:
            return PortfolioProject.objects.create(
                user=user,
                title=title,
                description=description,
                url=url,
                cover_file=cover_file
            )
        except Exception as e:
            logger.error(f"Error creating portfolio project for user {user.id}: {e}")
            raise

def update_portfolio_project(*, project: PortfolioProject, title: str = None, description: str = None, url: str = None, cover_file = None) -> PortfolioProject:
    """
    Actualiza la información de un proyecto existente.
    """
    with transaction.atomic():
        if title is not None:
            project.title = title
        if description is not None:
            project.description = description
        if url is not None:
            project.url = url
        if cover_file is not None:
            project.cover_file = cover_file
            
        project.save()
        return project

def delete_portfolio_project(*, project: PortfolioProject) -> None:
    """
    Elimina un proyecto del portfolio y sus referencias.
    """
    project.delete()
