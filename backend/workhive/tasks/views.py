from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.utils.timezone import now

from .models import DailyTask, Reminder
from .serializers import DailyTaskSerializer, ReminderSerializer


# 🔹 UPDATE TODAY TASK (UPDATE BUTTON)
class UpdateTodayTaskAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        today = now().date()

        try:
            task = DailyTask.objects.get(user=request.user, date=today)
        except DailyTask.DoesNotExist:
            return Response(
                {"error": "Create today task first"},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = DailyTaskSerializer(task, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Task updated successfully", "data": serializer.data},
                status=status.HTTP_200_OK
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

from django.utils.timezone import now
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import DailyTask
from .serializers import DailyTaskSerializer


# 🔹 GET TODAY TASKS (MY TASKS PAGE LOAD)
class TodayTaskAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = now().date()

        tasks = DailyTask.objects.filter(user=request.user, date=today)
        serializer = DailyTaskSerializer(tasks, many=True)
        return Response(serializer.data)


# 🔹 CREATE TODAY TASK (FIRST TIME SUBMIT)
class CreateTodayTaskAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        today = now().date()

        task_name = request.data.get('task_name')

        if not task_name:
            return Response(
                {"error": "task_name is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        task, created = DailyTask.objects.get_or_create(
            user=request.user,
            date=today,
            defaults={
                'task_name': task_name,
                'status': request.data.get('status', 'PENDING'),
                'description': request.data.get('description', ''),
                'hours': request.data.get('hours', 0.0),
            }
        )

        serializer = DailyTaskSerializer(task)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )


# 🔹 EMPLOYEE DASHBOARD - TODAY PENDING TASK
class TodayPendingTaskAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = now().date()

        tasks = DailyTask.objects.filter(
            user=request.user,
            date=today,
            status__in=['PENDING', 'IN_PROGRESS']
        )

        serializer = DailyTaskSerializer(tasks, many=True)
        return Response(serializer.data)

from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils.timezone import now

from users.models import User
from .models import DailyTask


class ManagerDashboardAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        # Allow only MANAGER
        if user.role != 'MANAGER':
            return Response({"error": "Only managers can access this"}, status=403)

        today = now().date()

        # 🔹 Employees under this manager
        assigned_workers = User.objects.filter(
            team_members__managers=user,
            role='EMPLOYEE'
        ).distinct()

        # 🔹 Today's pending tasks of those employees
        pending_tasks = DailyTask.objects.filter(
            user__team_members__managers=user,
            date=today,
            status='PENDING'
        ).distinct()

        data = {
            "total_employees": assigned_workers.count(),
            "today_pending_tasks": pending_tasks.count(),
        }

        return Response(data)

from django.utils.timezone import now
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from users.models import User
from .models import DailyTask
from .serializers import DailyTaskSerializer


class ManagerTodayTasksAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        # Only managers allowed
        if user.role != 'MANAGER':
            return Response({"error": "Only managers can access"}, status=403)

        today = now().date()

        # Employees under this manager
        employees = User.objects.filter(
            team_members__managers=user,
            role='EMPLOYEE'
        ).distinct()

        # Today tasks of those employees
        tasks = DailyTask.objects.filter(
            user__in=employees,
            date=today
        ).select_related('user')

        serializer = DailyTaskSerializer(tasks, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ManagerUpdateTaskStatusAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, task_id):
        user = request.user

        # Only managers allowed
        if user.role != 'MANAGER':
            return Response({"error": "Only managers can update tasks"}, status=403)

        try:
            task = DailyTask.objects.get(id=task_id)
        except DailyTask.DoesNotExist:
            return Response({"error": "Task not found"}, status=404)

        # Check: task belongs to employee under this manager
        if not User.objects.filter(
            id=task.user.id,
            team_members__managers=user
        ).exists():
            return Response({"error": "You are not allowed to update this task"}, status=403)

        status_value = request.data.get("status")

        if status_value not in ["PENDING", "IN_PROGRESS", "COMPLETED"]:
            return Response(
                {"error": "Invalid status. Use PENDING / IN_PROGRESS / COMPLETED"},
                status=400
            )

        task.status = status_value
        task.save()

        return Response(
            {"message": "Task status updated", "data": serializer.data},
            status=200
        )


# 🔹 REMINDER APIs
class CreateReminderAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ReminderSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(
                {"message": "Reminder created successfully", "data": serializer.data},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ReminderListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        reminders = Reminder.objects.filter(user=request.user).order_by('-created_at')
        serializer = ReminderSerializer(reminders, many=True)
        return Response(serializer.data)
