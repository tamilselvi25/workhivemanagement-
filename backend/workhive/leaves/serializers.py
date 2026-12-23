from rest_framework import serializers
from .models import LeaveRequest

class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_photo = serializers.ImageField(source='employee.profile_photo', read_only=True)

    class Meta:
        model = LeaveRequest
        fields = [
            'id',
            'employee',
            'employee_name',
            'employee_photo',
            'leave_type',
            'reason',
            'from_date',
            'to_date',
            'status',
            'created_at'
        ]
        read_only_fields = ['employee', 'status']
