from rest_framework import status, views
from rest_framework.response import Response
from django.core.exceptions import ValidationError

from apps.scrapers.serializers import ScraperConfigSerializer
from apps.scrapers.services.search_session_service import (
    create_search_session,
    reset_search_session,
    get_search_session,
    apply_config_data,
    config_to_dict,
    serialize_session_messages,
)
from apps.scrapers.services.chat import ScraperChatService


class SearchSessionListCreateApi(views.APIView):
    """Creates a unified search session (chat + draft config)."""

    def post(self, request):
        profile_id = request.data.get('profile_id')
        reset = bool(request.data.get('reset'))
        try:
            if reset:
                archived = reset_search_session(user=request.user, profile_id=profile_id)
                return Response({"reset": True, "archived": archived}, status=status.HTTP_200_OK)

            session = create_search_session(user=request.user, profile_id=profile_id)
            session = get_search_session(user=request.user, session_id=session.id)
        except ValidationError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(_serialize_session(session), status=status.HTTP_201_CREATED)


class SearchSessionDetailApi(views.APIView):
    """Returns session state, messages and linked config."""

    def get(self, request, session_id):
        try:
            session = get_search_session(user=request.user, session_id=session_id)
        except ValidationError as e:
            return Response({"error": str(e)}, status=status.HTTP_404_NOT_FOUND)

        return Response(_serialize_session(session))


class SearchSessionConfigApi(views.APIView):
    """Manual config updates from the right-hand form panel."""

    def patch(self, request, session_id):
        try:
            session = get_search_session(user=request.user, session_id=session_id)
        except ValidationError as e:
            return Response({"error": str(e)}, status=status.HTTP_404_NOT_FOUND)

        if not session.config:
            return Response({"error": "Session has no linked config."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            apply_config_data(
                config=session.config,
                data=request.data,
                session=session,
                is_complete=request.data['is_complete'] if 'is_complete' in request.data else None,
            )
        except ValidationError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(_serialize_session(session))


class ScraperChatApi(views.APIView):
    """Chat endpoint that auto-syncs extracted parameters to the linked ScraperConfig."""

    def post(self, request):
        message = request.data.get("message")
        session_id = request.data.get("session_id")
        if not message:
            return Response({"error": "El campo 'message' es requerido."}, status=status.HTTP_400_BAD_REQUEST)

        if request.user.credits <= 0:
            return Response(
                {"error": "No tienes créditos suficientes para interactuar con el Asistente de Búsqueda."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        result = ScraperChatService.process_chat_message(
            user=request.user,
            user_message=message,
            session_id=session_id,
        )
        return Response(result, status=status.HTTP_200_OK)


def _serialize_session(session) -> dict:
    config = session.config
    return {
        "session_id": session.id,
        "is_complete": session.is_complete,
        "config": config_to_dict(config=config) if config else session.final_config,
        "config_detail": ScraperConfigSerializer(config).data if config else None,
        "messages": serialize_session_messages(session=session),
    }
