from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import LeaveRequest
from .serializers import LeaveRequestSerializer
from notifications.utils import create_notification
from users.models import User


from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .serializers import LeaveRequestSerializer
from users.models import User
from notifications.utils import create_notification


class CreateLeaveRequestAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        # Only employees can request leave
        if user.role != 'EMPLOYEE':
            return Response(
                {"detail": "Only employees can request leave"},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = LeaveRequestSerializer(
            data=request.data,
            context={'request': request}
        )

        if serializer.is_valid():
            leave = serializer.save(employee=user)

            # ✅ FIX: Use full_name instead of get_full_name()
            sender_name = user.full_name if user.full_name else user.email

            # Notify HR users
            hr_users = User.objects.filter(role='HR')
            for hr in hr_users:
                create_notification(
                    sender=user,
                    receiver=hr,
                    message=f"New leave request from {sender_name}"
                )

            return Response(
                {
                    "message": "Leave request created successfully",
                    "leave_id": leave.id
                },
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import LeaveRequest
from .serializers import LeaveRequestSerializer
class LeaveListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        status_filter = request.query_params.get('status')

        if request.user.role == 'EMPLOYEE':
            leaves = LeaveRequest.objects.filter(employee=request.user).order_by('-created_at')
        else:
            # HR and Managers can see all or handle their specific filtering logic here
            leaves = LeaveRequest.objects.all().order_by('-created_at')

        if status_filter:
            leaves = leaves.filter(status=status_filter.upper())

        serializer = LeaveRequestSerializer(leaves, many=True)
        return Response(serializer.data)

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import LeaveRequest
from notifications.models import Notification


class LeaveStatusUpdateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, leave_id):
        user = request.user

        # Only HR / Manager can approve or reject
        if user.role not in ['HR', 'MANAGER']:
            return Response(
                {"detail": "You are not allowed to perform this action"},
                status=status.HTTP_403_FORBIDDEN
            )

        action = request.data.get('action')  # approve / reject

        try:
            leave = LeaveRequest.objects.get(id=leave_id)
        except LeaveRequest.DoesNotExist:
            return Response({"error": "Leave not found"}, status=404)

        if leave.status != 'PENDING':
            return Response(
                {"error": "This leave request is already processed"},
                status=400
            )

        if action == 'approve':
            leave.status = 'APPROVED'
            message = "Your leave request has been approved"
        elif action == 'reject':
            leave.status = 'REJECTED'
            message = "Your leave request has been rejected"
        else:
            return Response({"error": "Invalid action"}, status=400)

        leave.save()

        # 🔔 CREATE NOTIFICATION FOR EMPLOYEE (INSIDE METHOD)
        Notification.objects.create(
            sender=request.user,          # HR / Manager
            receiver=leave.employee,      # Employee
            message=message
        )

        return Response(
            {"message": f"Leave {leave.status.lower()} successfully"},
            status=status.HTTP_200_OK
        )

from datetime import date
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import LeaveRequest

class LeaveDashboardAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = date.today()

        pending_count = LeaveRequest.objects.filter(status='PENDING').count()
        approved_count = LeaveRequest.objects.filter(status='APPROVED').count()
        this_month_count = LeaveRequest.objects.filter(
            from_date__month=today.month,
            from_date__year=today.year
        ).count()

        data = {
            "pending": pending_count,
            "approved": approved_count,
            "this_month": this_month_count
        }

        return Response(data)
