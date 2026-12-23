from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response




from .models import Project
from .serializers import AssignProjectTeamSerializer
from teams.models import Team


class AssignProjectToTeamAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, project_id):

        # Only MANAGER
        if request.user.role != 'MANAGER':
            return Response(
                {"error": "Only managers can assign projects"},
                status=403
            )

        try:
            project = Project.objects.get(
                id=project_id,
                created_by=request.user
            )
        except Project.DoesNotExist:
            return Response(
                {"error": "Project not found"},
                status=404
            )

        serializer = AssignProjectTeamSerializer(data=request.data)
        if serializer.is_valid():

            team = Team.objects.get(id=serializer.validated_data['team_id'])

            # Optional safety: manager can assign only his team
            if request.user not in team.managers.all():
                return Response(
                    {"error": "You are not manager of this team"},
                    status=403
                )

            project.team = team
            project.save()

            return Response(
                {"message": "Project assigned to team successfully"},
                status=200
            )

        return Response(serializer.errors, status=400)

from teams.models import Team
from .serializers import ManagerTeamListSerializer


class ManagerTeamsListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role != 'MANAGER':
            return Response(
                {"error": "Only managers can view teams"},
                status=403
            )

        teams = Team.objects.filter(managers=request.user)

        serializer = ManagerTeamListSerializer(teams, many=True)
        return Response(serializer.data, status=200)

# projects/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status

from .models import Project
from .serializers import (
    CreateProjectSerializer,
    ManagerProjectListSerializer
)


class CreateProjectAPIView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        user = request.user

        if user.role != 'MANAGER':
            return Response({"detail": "Not allowed"}, status=403)

        serializer = CreateProjectSerializer(
            data=request.data
        )
        serializer.is_valid(raise_exception=True)

        team = None
        # In multipart, team_id might come as a string, serializer handles validation but we need to pop it if we manually handle relation
        if 'team_id' in serializer.validated_data:
            team_id = serializer.validated_data.pop('team_id')
            if team_id:
                try:
                    team = Team.objects.get(id=team_id)
                except Team.DoesNotExist:
                    pass

        serializer.save(
            created_by=user,
            team=team
        )

        return Response(
            {"message": "Project created successfully"},
            status=status.HTTP_201_CREATED
        )



class ManagerProjectsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if user.role != 'MANAGER':
            return Response({"detail": "Not allowed"}, status=403)

        projects = Project.objects.filter(created_by=user)

        status_filter = request.query_params.get('status')
        if status_filter:
            projects = projects.filter(status=status_filter)

        serializer = ManagerProjectListSerializer(projects, many=True)
        return Response(serializer.data)

from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from users.models import User
from .models import Project
from .serializers import HRProjectSerializer


# 🔹 DIRECTOR: VIEW ALL PROJECTS IN COMPANY
class DirectorProjectListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'DIRECTOR':
            return Response({"error": "Only Directors can access this"}, status=403)

        projects = Project.objects.all().order_by('-created_at')
        serializer = HRProjectSerializer(projects, many=True)

        return Response(serializer.data)


# 🔹 EMPLOYEE: VIEW PROJECTS ASSIGNED TO THEIR TEAMS
class EmployeeProjectListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'EMPLOYEE':
            return Response({"error": "Only Employees can access this"}, status=403)

        projects = Project.objects.filter(team__members=request.user).order_by('-created_at')
        serializer = HRProjectSerializer(projects, many=True)

        return Response(serializer.data)


class UpdateProjectStatusAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, project_id):
        try:
            project = Project.objects.get(id=project_id)
        except Project.DoesNotExist:
            return Response({"error": "Project not found"}, status=404)

        # Check permission: Manager (owner) or Employee (team member)
        is_manager = project.created_by == request.user
        is_team_member = project.team and project.team.members.filter(id=request.user.id).exists()

        if not (is_manager or is_team_member):
             return Response({"error": "Not authorized to update this project"}, status=403)

        status_val = request.data.get('status')
        if status_val not in ['PENDING', 'IN_PROGRESS', 'COMPLETED']:
             return Response({"error": "Invalid status"}, status=400)

        project.status = status_val
        project.save()

        return Response({"message": "Project status updated successfully"})
