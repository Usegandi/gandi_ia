from rest_framework import status, views
from rest_framework.response import Response
from apps.profiles.pagination import JobResultsPagination
from apps.profiles.selectors import (
    profile_list, 
    profile_get_by_id,
    user_job_results_get, 
    profile_dashboard_stats_get,
    job_result_notes_get
)
from apps.profiles.services import (
    profile_create, 
    profile_update, 
    profile_delete,
    job_result_bulk_delete,
    job_result_bulk_tag,
    job_result_convert_to_opportunity,
    job_result_revert_from_opportunity,
    job_result_note_create
)
from apps.profiles.serializers import (
    ProfessionalProfileSerializer, 
    JobResultSerializer,
    JobResultNoteSerializer
)
from django.core.exceptions import ValidationError, ObjectDoesNotExist

class DashboardStatsApi(views.APIView):
    def get(self, request):
        stats = profile_dashboard_stats_get(user=request.user)
        recent_jobs = user_job_results_get(user=request.user)[:10]
        profiles = profile_list(user=request.user)

        return Response({
            "stats": stats,
            "recent_jobs": JobResultSerializer(recent_jobs, many=True).data,
            "profiles": ProfessionalProfileSerializer(profiles, many=True).data,
        })

class ProfileListCreateApi(views.APIView):
    def get(self, request):
        profiles = profile_list(user=request.user)
        serializer = ProfessionalProfileSerializer(profiles, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ProfessionalProfileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            profile = profile_create(
                user=request.user,
                title=serializer.validated_data['title'],
                skill_names=serializer.validated_data['skill_names'],
                description=serializer.validated_data.get('description', ''),
            )
        except ValidationError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(ProfessionalProfileSerializer(profile).data, status=status.HTTP_201_CREATED)

class ProfileDetailApi(views.APIView):
    def get(self, request, profile_id):
        profile = profile_get_by_id(user=request.user, profile_id=profile_id)
        serializer = ProfessionalProfileSerializer(profile)
        return Response(serializer.data)

    def patch(self, request, profile_id):
        profile = profile_get_by_id(user=request.user, profile_id=profile_id)
        serializer = ProfessionalProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        try:
            profile = profile_update(
                profile=profile,
                title=serializer.validated_data.get('title'),
                skill_names=serializer.validated_data.get('skill_names'),
                description=serializer.validated_data.get('description'),
            )
        except ValidationError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(ProfessionalProfileSerializer(profile).data)

    def delete(self, request, profile_id):
        profile = profile_get_by_id(user=request.user, profile_id=profile_id)
        profile_delete(profile=profile)
        return Response(status=status.HTTP_204_NO_CONTENT)

class JobResultListApi(views.APIView):
    pagination_class = JobResultsPagination

    def get(self, request):
        profile_id = request.query_params.get('profile_id')
        if profile_id:
            profile_id = int(profile_id)

        config_id = request.query_params.get('config_id')
        if config_id:
            config_id = int(config_id)

        is_opportunity = request.query_params.get('is_opportunity')
        if is_opportunity is not None:
            is_opportunity = is_opportunity.lower() in ('true', '1', 'yes')

        q = request.query_params.get('q', '').strip() or None

        min_match = request.query_params.get('min_match')
        if min_match is not None:
            try:
                min_match = float(min_match)
            except (TypeError, ValueError):
                min_match = None

        has_contact = request.query_params.get('has_contact')
        if has_contact is not None:
            has_contact = has_contact.lower() in ('true', '1', 'yes')

        contact_fields_raw = request.query_params.get('contact_fields', '')
        contact_fields = [
            part.strip()
            for part in contact_fields_raw.split(',')
            if part.strip() in ('phone', 'email', 'website')
        ] or None

        is_saved = request.query_params.get('is_saved')
        if is_saved is not None:
            is_saved = is_saved.lower() in ('true', '1', 'yes')

        ordering = request.query_params.get('ordering', '-match_score')

        jobs = user_job_results_get(
            user=request.user,
            profile_id=profile_id,
            config_id=config_id,
            is_opportunity=is_opportunity,
            q=q,
            min_match=min_match,
            has_contact=has_contact,
            contact_fields=contact_fields,
            is_saved=is_saved,
            ordering=ordering,
        )

        paginator = JobResultsPagination()
        page = paginator.paginate_queryset(jobs, request, view=self)
        if page is not None:
            serializer = JobResultSerializer(page, many=True)
            return paginator.get_paginated_response(serializer.data)

        serializer = JobResultSerializer(jobs, many=True)
        return Response(serializer.data)

class JobBulkActionApi(views.APIView):
    def post(self, request):
        action = request.data.get('action')
        job_ids = request.data.get('ids', [])
        
        if not action or not job_ids:
            return Response({"error": "action and ids are required"}, status=status.HTTP_400_BAD_REQUEST)
        
        if action == 'delete':
            count = job_result_bulk_delete(user=request.user, job_ids=job_ids)
            return Response({"message": f"{count} items deleted successfully"})
            
        elif action == 'tag':
            tag_names = request.data.get('params', {}).get('tags', [])
            if not tag_names:
                return Response({"error": "tags parameter is required for tag action"}, status=status.HTTP_400_BAD_REQUEST)
            
            job_result_bulk_tag(user=request.user, job_ids=job_ids, tag_names=tag_names)
            return Response({"message": "Tags applied successfully"})
            
        return Response({"error": f"Unknown action: {action}"}, status=status.HTTP_400_BAD_REQUEST)

class JobResultConvertApi(views.APIView):
    def post(self, request, job_id):
        try:
            job_result = job_result_convert_to_opportunity(user=request.user, job_id=job_id)
            return Response(JobResultSerializer(job_result).data)
        except ObjectDoesNotExist:
            return Response({"error": "Job result not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, job_id):
        try:
            job_result = job_result_revert_from_opportunity(user=request.user, job_id=job_id)
            return Response(JobResultSerializer(job_result).data)
        except ObjectDoesNotExist:
            return Response({"error": "Job result not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class JobResultNotesApi(views.APIView):
    def get(self, request, job_id):
        notes = job_result_notes_get(user=request.user, job_id=job_id)
        serializer = JobResultNoteSerializer(notes, many=True)
        return Response(serializer.data)

    def post(self, request, job_id):
        content = request.data.get('content')
        if not content:
            return Response({"error": "Content is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            note = job_result_note_create(user=request.user, job_id=job_id, content=content)
            serializer = JobResultNoteSerializer(note)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except ObjectDoesNotExist:
            return Response({"error": "Job result not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
