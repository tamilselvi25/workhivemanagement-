from rest_framework import serializers
from .models import DailyTask

class DailyTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyTask
        fields = [
            'task_name',     # ✅ must match model field
            'status',
            'description',
            'hours',
            'id',
        ]

from rest_framework import serializers
from .models import DailyTask

class ManagerTaskReviewSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = DailyTask
        fields = [
            'id',
            'task_name',
            'employee_name',
            'status',
            'date',
            'hours',
        ]

from .models import Reminder

class ReminderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reminder
        fields = ['id', 'title', 'description', 'reminder_time', 'participants', 'created_at']
        read_only_fields = ['id', 'created_at']
