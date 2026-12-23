from rest_framework import serializers
from .models import Project

class CreateProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = [
            'title',
            'description',
            'deadline',
            'review_on',
            'budget',
            'budget',
            'files',
            'team_id'
        ]

    team_id = serializers.IntegerField(write_only=True, required=False)

from teams.models import Team


class AssignProjectTeamSerializer(serializers.Serializer):
    team_id = serializers.IntegerField()

    def validate_team_id(self, value):
        if not Team.objects.filter(id=value).exists():
            raise serializers.ValidationError("Team not found")
        return value

from teams.models import Team
from .models import Project


class ManagerTeamListSerializer(serializers.ModelSerializer):
    project_name = serializers.SerializerMethodField()
    project_progress = serializers.SerializerMethodField()
    project_status = serializers.SerializerMethodField()
    team_size = serializers.SerializerMethodField()

    class Meta:
        model = Team
        fields = [
            'id',
            'team_name',
            'team_size',
            'project_name',
            'project_progress',
            'project_status'
        ]

    def get_project_name(self, team):
        project = team.projects.first()
        return project.title if project else None

    def get_project_progress(self, team):
        project = team.projects.first()
        return project.progress if project else 0

    def get_project_status(self, team):
        project = team.projects.first()
        return project.status if project else None

    def get_team_size(self, team):
        return team.members.count()

# projects/serializers.py
from rest_framework import serializers
from .models import Project

class ManagerProjectListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = [
            'id',
            'title',
            'progress',
            'status',
            'deadline'
        ]


from rest_framework import serializers
from .models import Project


class HRProjectSerializer(serializers.ModelSerializer):
    managed_by = serializers.CharField(
        source='created_by.full_name',
        read_only=True
    )
    team_name = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id',
            'title',
            'status',
            'progress',
            'managed_by',
            'team_name',
            'deadline'
        ]

    def get_team_name(self, obj):
        return obj.team.team_name if obj.team else None
