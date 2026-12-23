from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.generics import DestroyAPIView

from .serializers import UserCreateSerializer
from .permissions import IsAdminUserRole
from .serializers import EmployeeProfileSerializer

from .serializers import UserUpdateSerializer
from django.shortcuts import get_object_or_404

from .models import User
from .serializers import (
    ManagerProfileSerializer,
    ManagerProfileUpdateSerializer
)
from projects.models import Project
from django.db import models



from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser   # ✅ ADD THIS
from rest_framework.response import Response
from rest_framework import status

from .serializers import UserCreateSerializer, UserListSerializer

from .permissions import IsAdminUserRole


class CreateUserAPIView(APIView):
    permission_classes = [IsAuthenticated, IsAdminUserRole]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = UserCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "User created successfully"},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response

class DashboardAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if user.role == 'ADMIN':
            return Response({
                "role": "ADMIN",
                "message": "Welcome Admin",
                "can_create_users": True,
                "can_view_all_users": True
            })

        elif user.role == 'HR':
            return Response({
                "role": "HR",
                "message": "Welcome HR",
                "can_create_users": False,
                "can_manage_employees": True
            })

        elif user.role == 'DIRECTOR':
            total_projects = Project.objects.count()
            total_employees = User.objects.filter(role='EMPLOYEE').count()
            total_managers = User.objects.filter(role='MANAGER').count()
            
            return Response({
                "role": "DIRECTOR",
                "message": "Welcome Director",
                "total_projects": total_projects,
                "total_employees": total_employees,
                "total_managers": total_managers,
                "can_view_reports": True
            })

        elif user.role == 'MANAGER':
            from tasks.models import DailyTask
            from projects.models import Project
            from teams.models import Team
            from tasks.serializers import ManagerTaskReviewSerializer
            import datetime
            
            today = datetime.date.today()
            
            print(f"DEBUG: Manager {user.email} calling dashboard")
            
            # 1. Managed Teams (Assigned as manager OR Created by me)
            managed_teams = Team.objects.filter(
                models.Q(managers=user) | models.Q(created_by=user)
            ).distinct()
            print(f"DEBUG: Managed Teams: {[t.team_name for t in managed_teams]}")
            
            # 2. Active Projects
            active_projects_count = Project.objects.filter(
                status='ACTIVE'
            ).filter(
                models.Q(team__in=managed_teams) | models.Q(created_by=user)
            ).distinct().count()
            
            # 3. Pending Tasks
            member_ids = User.objects.filter(team_members__in=managed_teams).values_list('id', flat=True).distinct()
            print(f"DEBUG: Found member IDs: {list(member_ids)}")
            
            pending_count = DailyTask.objects.filter(
                user__id__in=member_ids,
                date=today,
                status__in=['PENDING', 'IN_PROGRESS']
            ).count()
            print(f"DEBUG: Pending Count: {pending_count}")

            # 4. Review List (Tasks updated today)
            # Logic: Show ALL tasks from team members for today to debug visibility
            review_tasks = DailyTask.objects.filter(
                user__id__in=member_ids,
                date=today
            ).order_by('-id')[:10]
            
            print(f"DEBUG: Found {review_tasks.count()} review tasks")
            for t in review_tasks:
                print(f"DEBUG: Task: {t.task_name}, Status: {t.status}, User: {t.user.email}")
            
            review_data = ManagerTaskReviewSerializer(review_tasks, many=True).data

            return Response({
                "role": "MANAGER",
                "message": "Welcome Manager",
                "stats": {
                    "active_projects": active_projects_count,
                    "pending_tasks": pending_count
                },
                "tasks_to_review": review_data
            })

        elif user.role == 'EMPLOYEE':
            from tasks.models import DailyTask, Reminder
            from tasks.serializers import ReminderSerializer
            import datetime

            today = datetime.date.today()
            
            # 1. Pending Tasks
            pending_count = DailyTask.objects.filter(
                user=user, 
                status__in=['PENDING', 'IN_PROGRESS']
            ).count()

            # 2. Completed Today
            completed_today_tasks = DailyTask.objects.filter(
                user=user, 
                status='COMPLETED',
                date=today
            )
            completed_today_count = completed_today_tasks.count()
            
            # 3. Hours Logged Today
            from django.db.models import Sum
            hours_logged = DailyTask.objects.filter(user=user, date=today).aggregate(Sum('hours'))['hours__sum'] or 0

            # 4. Today's Report Status
            # Check if any task is updated today
            is_updated = DailyTask.objects.filter(user=user, date=today).exists()
            report_status = "Updated" if is_updated else "Not Updated"

            # 5. Schedule (Latest 3 reminders as fallback since no date field)
            # Ideal would be filtering by date, but using latest 3 created for now
            reminders = Reminder.objects.filter(user=user).order_by('-created_at')[:3]
            reminder_data = ReminderSerializer(reminders, many=True).data

            return Response({
                "role": "EMPLOYEE",
                "message": "Welcome Employee",
                "stats": {
                    "pending_tasks": pending_count,
                    "completed_today": completed_today_count,
                    "hours_logged": str(hours_logged) 
                },
                "report_status": report_status,
                "today_schedule": reminder_data,
                "urgent_banner": {
                    "text": "Project deadline updated: Marketing Campaign due today at 5 PM",
                     "visible": True
                }
            })

        return Response({"error": "Invalid role"}, status=400)

from rest_framework.permissions import IsAuthenticated
from .serializers import UserProfileSerializer
from rest_framework.response import Response
from rest_framework.views import APIView


class MyProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data)

    def put(self, request):
        print(f"DEBUG: MyProfileAPIView PUT called. User: {request.user}")
        print(f"DEBUG: Data keys: {request.data.keys()}")
        print(f"DEBUG: Files keys: {request.FILES.keys()}")
        serializer = UserProfileSerializer(
            request.user,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Profile updated successfully"})
        return Response(serializer.errors, status=400)



class AdminDeleteUserAPIView(DestroyAPIView):
    queryset = User.objects.all()
    permission_classes = [IsAuthenticated]

    def delete(self, request, *args, **kwargs):
        if request.user.role != 'ADMIN':
            return Response({"error": "Permission denied"}, status=403)
        return super().delete(request, *args, **kwargs)

class ManagerProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'MANAGER':
            return Response(
                {"error": "Only managers can view this profile"},
                status=403
            )

        serializer = ManagerProfileSerializer(request.user)
        return Response(serializer.data, status=200)

class ManagerProfileUpdateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        if request.user.role != 'MANAGER':
            return Response(
                {"error": "Only managers can update profile"},
                status=403
            )

        serializer = ManagerProfileUpdateSerializer(
            request.user,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Profile updated successfully"},
                status=200
            )

        return Response(serializer.errors, status=400)

class EmployeeProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        # Only EMPLOYEE allowed
        if user.role != 'EMPLOYEE':
            return Response(
                {"detail": "Only employees can access this profile"},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = EmployeeProfileSerializer(user)
        return Response(serializer.data, status=status.HTTP_200_OK)




from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from .models import User
from .serializers import HREmployeeDetailSerializer
from .permissions import IsHRRole
from .serializers import HREmployeeListSerializer



class HREmployeeDetailAPIView(APIView):
    permission_classes = [IsAuthenticated, IsHRRole]

    def get(self, request, pk):
        employee = get_object_or_404(
            User,
            id=pk,
            role='EMPLOYEE'
        )

        serializer = HREmployeeDetailSerializer(employee)
        return Response(serializer.data)

class HREmployeeListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        print(f"DEBUG: HREmployeeListAPIView called by user: {request.user.email}, role: {request.user.role}")
        if request.user.role not in ['HR', 'MANAGER']:
            print("DEBUG: Permission denied. Role is not HR or MANAGER.")
            return Response({"detail": "Only HR or Manager allowed"}, status=403)

        employees = User.objects.filter(role='EMPLOYEE')
        print(f"DEBUG: Found {employees.count()} employees")
        serializer = HREmployeeListSerializer(employees, many=True)
        return Response(serializer.data)

class AdminUserListAPIView(APIView):
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        role = request.query_params.get('role')  # MANAGER / HR / EMPLOYEE / CLIENT

        users = User.objects.all().order_by('-id')

        if role:
            users = users.filter(role=role.upper())

        serializer = UserListSerializer(users, many=True)
        serializer = UserListSerializer(users, many=True)
        return Response(serializer.data)

# 🔹 DIRECTOR: VIEW ALL USERS (Manager, HR, Employee)
class DirectorUserListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'DIRECTOR':
            return Response({"error": "Only Directors can access this"}, status=403)

        # Fetch all except Admin and Director themselves
        users = User.objects.filter(role__in=['MANAGER', 'HR', 'EMPLOYEE']).order_by('role', 'full_name')
        serializer = UserListSerializer(users, many=True)
        return Response(serializer.data)

class AdminUserUpdateAPIView(APIView):
    permission_classes = [IsAuthenticated, IsAdminUserRole]
    parser_classes = [MultiPartParser, FormParser]

    def put(self, request, user_id):
        user = get_object_or_404(User, id=user_id)

        serializer = UserUpdateSerializer(
            user,
            data=request.data,
            partial=True  # 👈 only update sent fields
        )

        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "User updated successfully"},
                status=status.HTTP_200_OK
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AdminUserDeleteAPIView(APIView):
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def delete(self, request, user_id):
        user = get_object_or_404(User, id=user_id)

        user.delete()
        return Response(
            {"message": "User deleted successfully"},
            status=status.HTTP_200_OK
        )

# 🔹 MANAGER: VIEW EMPLOYEE DETAILS
class ManagerEmployeeDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        if request.user.role not in ['MANAGER', 'DIRECTOR']:
            return Response({"error": "Only Managers and Directors can access this"}, status=403)

        # Ensure the target user is an EMPLOYEE
        employee = get_object_or_404(User, id=pk, role='EMPLOYEE')

        # Create a simple serializer or manual response
        data = {
            "id": employee.id,
            "full_name": employee.full_name,
            "email": employee.email,
            "phone_number": employee.phone_number,
            "designation": employee.designation,
            "role": employee.role,
            "profile_photo": employee.profile_photo.url if employee.profile_photo else None,
            "tag_code": employee.tag_code,
            "date_of_birth": str(employee.date_of_birth) if employee.date_of_birth else None
        }

        return Response(data)
