from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import Notification
from .serializers import NotificationSerializer


# 🔹 CREATE NOTIFICATION (Admin / Manager / System)
class CreateNotificationAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # 🔒 Only Director and Manager can send notifications
        if request.user.role not in ['DIRECTOR', 'MANAGER']:
            return Response(
                {"detail": "Only Director or Manager can send notifications"},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = NotificationSerializer(data=request.data)

        if serializer.is_valid():
            target_role = request.data.get('target_role')
            
            if target_role in ['MANAGER', 'HR', 'EMPLOYEE']:
                from users.models import User
                users = User.objects.filter(role=target_role)
                notifications = []
                for user in users:
                    notifications.append(Notification(
                        title=serializer.validated_data['title'],
                        message=serializer.validated_data['message'],
                        sender=request.user,
                        receiver=user
                    ))
                Notification.objects.bulk_create(notifications)
                return Response({"message": f"Broacast sent to {users.count()} users"}, status=201)

            serializer.save(sender=request.user)
            return Response(
                {"message": "Notification sent successfully"},
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# 🔹 EMPLOYEE – GET MY NOTIFICATIONS
class MyNotificationsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notifications = Notification.objects.filter(
            receiver=request.user
        ).order_by('-created_at')

        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)

class MarkNotificationReadAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, notification_id):
        try:
            notification = Notification.objects.get(
                id=notification_id,
                receiver=request.user
            )
        except Notification.DoesNotExist:
            return Response(
                {"detail": "Notification not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        notification.is_read = True
        notification.save()

        return Response(
            {"message": "Notification marked as read"},
            status=status.HTTP_200_OK
        )

class UnreadNotificationCountAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        count = Notification.objects.filter(
            receiver=request.user,
            is_read=False
        ).count()

        return Response(
            {"unread_count": count},
            status=status.HTTP_200_OK
        )
        return Response(
            {"unread_count": count},
            status=status.HTTP_200_OK
        )

# 🔹 MARK ALL READ
class MarkAllNotificationsReadAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Notification.objects.filter(
            receiver=request.user,
            is_read=False
        ).update(is_read=True)

        return Response(
            {"message": "All notifications marked as read"},
            status=status.HTTP_200_OK
        )
