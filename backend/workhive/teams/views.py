from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .serializers import TeamCreateSerializer


class CreateTeamAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != 'MANAGER':
            return Response(
                {"error": "Only managers can create teams"},
                status=403
            )

        serializer = TeamCreateSerializer(data=request.data)
        if serializer.is_valid():
            team = serializer.save(created_by=request.user)
            return Response(
                {"message": "Team created successfully", "team_id": team.id},
                status=201
            )

        return Response(serializer.errors, status=400)

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Team

# 🔹 DIRECTOR: VIEW ALL TEAMS CREATED BY MANAGERS
class DirectorTeamListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'DIRECTOR':
            return Response({"error": "Only Directors can access this"}, status=403)

        teams = Team.objects.all().order_by('-created_at')

        data = []
        for team in teams:
            data.append({
                "id": team.id,
                "team_name": team.team_name,
                "team_code": team.team_code,
                "created_by": team.created_by.email,
                "managers": [m.email for m in team.managers.all()],
                "members_count": team.members.count(),
                "created_at": team.created_at
            })

        return Response(data)

# 🔹 DIRECTOR: VIEW TEAM DETAILS
class DirectorTeamDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        if request.user.role != 'DIRECTOR':
            return Response({"error": "Only Directors can access this"}, status=403)

        team = get_object_or_404(Team, id=pk)

        members_data = []
        for member in team.members.all():
            members_data.append({
                "id": member.id,
                "full_name": member.full_name,
                "email": member.email,
                "designation": member.designation,
                "role": member.role,
                "profile_photo": member.profile_photo.url if member.profile_photo else None
            })

        data = {
            "id": team.id,
            "team_name": team.team_name,
            "team_code": team.team_code,
            "members": members_data
        }

        return Response(data)

class ManagerTeamListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'MANAGER':
            return Response({"error": "Only Managers can access this"}, status=403)

        # Fetch teams where the user is the creator OR is in the managers list
        from django.db.models import Q
        teams = Team.objects.filter(Q(created_by=request.user) | Q(managers=request.user)).distinct().order_by('-created_at')

        data = []
        for team in teams:
            data.append({
                "id": team.id,
                "team_name": team.team_name,
                "team_code": team.team_code,
                "members_count": team.members.count(),
                "created_at": team.created_at
            })

        return Response(data)

from django.shortcuts import get_object_or_404

class ManagerTeamDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        if request.user.role != 'MANAGER':
            return Response({"error": "Only Managers can access this"}, status=403)

        from django.db.models import Q
        # Check if manager has access to this team
        team = get_object_or_404(Team, id=pk)
        
        # Verify ownership or management
        if team.created_by != request.user and not team.managers.filter(id=request.user.id).exists():
             return Response({"error": "You do not have permission to view this team"}, status=403)

        members_data = []
        for member in team.members.all():
            members_data.append({
                "id": member.id,
                "full_name": member.full_name,
                "email": member.email,
                "designation": member.designation,
                "role": member.role,
                "profile_photo": member.profile_photo.url if member.profile_photo else None
            })

        data = {
            "id": team.id,
            "team_name": team.team_name,
            "team_code": team.team_code,
            "members": members_data
        }

        return Response(data)
