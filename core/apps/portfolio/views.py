from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import PortfolioProject
from .serializers import PortfolioProjectSerializer
from .selectors import get_user_portfolio_projects, get_portfolio_project
from .services import create_portfolio_project, update_portfolio_project, delete_portfolio_project


class PortfolioProjectViewSet(viewsets.ModelViewSet):
    """
    Vista responsable exclusivamente de recibir peticiones HTTP relacionadas con proyectos
    de portfolio, delegando su comportamiento a servicios y selectores.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = PortfolioProjectSerializer

    def get_queryset(self):
        return get_user_portfolio_projects(user=self.request.user)

    def perform_create(self, serializer):
        project = create_portfolio_project(
            user=self.request.user,
            **serializer.validated_data
        )
        serializer.instance = project

    def perform_update(self, serializer):
        project = get_portfolio_project(user=self.request.user, project_id=self.kwargs.get('pk'))
        updated_project = update_portfolio_project(
            project=project,
            **serializer.validated_data
        )
        serializer.instance = updated_project

    def perform_destroy(self, instance):
        # instance es resuelto por DRF en destroy automáticamente
        delete_portfolio_project(project=instance)
