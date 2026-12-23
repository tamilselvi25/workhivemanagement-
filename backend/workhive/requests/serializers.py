from rest_framework import serializers
from .models import ManagerRequest

class ManagerRequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ManagerRequest
        fields = [
            'title',
            'subject',
            'request_type',
            'count',
            'project'
        ]


class ManagerRequestListSerializer(serializers.ModelSerializer):
    class Meta:
        model = ManagerRequest
        fields = '__all__'
from rest_framework import serializers
from .models import ManagerRequest

class DirectorRequestSerializer(serializers.ModelSerializer):
    project_title = serializers.CharField(source='project.title', read_only=True)
    requested_by = serializers.CharField(source='requested_by.full_name', read_only=True)
    manager_id = serializers.IntegerField(source='requested_by.id', read_only=True)

    class Meta:
        model = ManagerRequest
        fields = [
            'id',
            'title',
            'subject',
            'request_type',
            'project_title',
            'requested_by',
            'manager_id',
            'count',
            'status',
            'is_urgent',
            'created_at',
        ]
