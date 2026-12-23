from rest_framework import serializers
from .models import Team
from users.models import User


class TeamCreateSerializer(serializers.ModelSerializer):
    managers = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role='MANAGER'),
        many=True,
        required=False
    )
    members = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role='EMPLOYEE'),
        many=True
    )

    class Meta:
        model = Team
        fields = [
            'team_name',
            'team_code',
            'managers',
            'members'
        ]

    def validate_managers(self, value):
        if len(value) > 2:
            raise serializers.ValidationError("Maximum 2 managers allowed")
        return value

    def validate_members(self, value):
        if len(value) > 6:
            raise serializers.ValidationError("Maximum 6 members allowed")
        return value
