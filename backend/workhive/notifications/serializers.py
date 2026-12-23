from rest_framework import serializers
from .models import Notification
from users.models import User

class NotificationSerializer(serializers.ModelSerializer):
    receiver = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        required=False,
        allow_null=True
    )

    class Meta:
        model = Notification
        fields = [
            'id',
            'sender',
            'receiver',
            'title',
            'message',
            'is_read',
            'created_at'
        ]
        read_only_fields = ['sender', 'created_at']
