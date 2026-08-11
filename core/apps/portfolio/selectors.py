from django.shortcuts import get_object_or_404
from .models import PortfolioProject

def get_user_portfolio_projects(*, user):
    """
    Retorna todos los proyectos del portfolio asociados a un usuario.
    """
    return PortfolioProject.objects.filter(user=user)

def get_portfolio_project(*, user, project_id):
    """
    Retorna un proyecto del portfolio especifíco para un usuario.
    """
    return get_object_or_404(PortfolioProject, user=user, id=project_id)
