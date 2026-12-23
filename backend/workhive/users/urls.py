from django.urls import path
from .views import (
    MyProfileAPIView,
    ManagerProfileAPIView,
    ManagerProfileUpdateAPIView,
    AdminUserListAPIView,
    EmployeeProfileAPIView,
    CreateUserAPIView,
    AdminUserUpdateAPIView,
    AdminUserDeleteAPIView,
    HREmployeeListAPIView,
    HREmployeeDetailAPIView,
    DirectorUserListAPIView,
    DashboardAPIView,
    ManagerEmployeeDetailAPIView
)

urlpatterns = [
    # 🔹 DASHBOARD
    path('dashboard/', DashboardAPIView.as_view(), name='dashboard'),

    # 🔹 PROFILE
    path('profile/', MyProfileAPIView.as_view(), name='my-profile'),

    # 🔹 MANAGER
    path('manager/profile/', ManagerProfileAPIView.as_view(), name='manager-profile'),
    path('manager/profile/update/', ManagerProfileUpdateAPIView.as_view(), name='manager-profile-update'),
    path('manager/employees/<int:pk>/', ManagerEmployeeDetailAPIView.as_view()),

    # 🔹 ADMIN
    path('admin/users/', AdminUserListAPIView.as_view(), name='admin-users-list'),
    path('admin/create/', CreateUserAPIView.as_view(), name='admin-create-user'),
    path('admin/users/<int:user_id>/update/', AdminUserUpdateAPIView.as_view()),
    path('admin/users/<int:user_id>/delete/', AdminUserDeleteAPIView.as_view()),

    # 🔹 EMPLOYEE
    path('employee/profile/', EmployeeProfileAPIView.as_view(), name='employee-profile'),

    # 🔹 HR
    path('hr/employees/', HREmployeeListAPIView.as_view(), name='hr-employee-list'),
    path('hr/employees/<int:pk>/', HREmployeeDetailAPIView.as_view(), name='hr-employee-detail'),
    
    # 🔹 DIRECTOR
    path('director/users/', DirectorUserListAPIView.as_view()),
]
