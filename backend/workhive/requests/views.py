from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from projects.models import Project
from .models import ManagerRequest
from .serializers import (
    ManagerRequestCreateSerializer,
    ManagerRequestListSerializer,
    DirectorRequestSerializer
)
from notifications.models import Notification


# 1️⃣ Manager sends request to Director
class CreateManagerRequestAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ManagerRequestCreateSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(requested_by=request.user)
            return Response(
                {"message": "Request sent to Director"},
                status=status.HTTP_201_CREATED
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# 2️⃣ Director Dashboard (Counts + Pending Requests)
class DirectorDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        active_projects = Project.objects.filter(status='ACTIVE').count()
        pending_approvals = ManagerRequest.objects.filter(status='PENDING').count()

        requests = ManagerRequest.objects.filter(status='PENDING').order_by('-created_at')
        serializer = DirectorRequestSerializer(requests, many=True)

        return Response({
            "active_projects": active_projects,
            "pending_approvals": pending_approvals,
            "approval_requests": serializer.data
        })


# 3️⃣ Director Approve / Reject Request
class DirectorApproveRejectAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, request_id):
        action = request.data.get('action')  # "APPROVED" or "REJECTED"
        comment = request.data.get('comment', '')

        try:
            req = ManagerRequest.objects.get(id=request_id)
        except ManagerRequest.DoesNotExist:
            return Response({"error": "Request not found"}, status=404)

        if action not in ['APPROVED', 'REJECTED']:
            return Response({"error": "Invalid action"}, status=400)

        req.status = action
        req.director_comment = comment
        req.save()

        # 🔔 Notify Manager
        Notification.objects.create(
            title=f"Request {action}",
            message=comment if comment else f"Your request for {req.title} has been {action.lower()}.",
            sender=request.user,
            receiver=req.requested_by
        )

        return Response({"message": f"Request {action} successfully"})
