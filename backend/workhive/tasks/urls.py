from django.urls import path
from .views import (
    TodayTaskAPIView,
    CreateTodayTaskAPIView,
    UpdateTodayTaskAPIView,
    ManagerDashboardAPIView,
    ManagerTodayTasksAPIView,
    ManagerTodayTasksAPIView,
    ManagerUpdateTaskStatusAPIView,
    CreateReminderAPIView,
    ReminderListAPIView,
)

urlpatterns = [
    # Employee
    path('today/', TodayTaskAPIView.as_view()),
    path('today/create/', CreateTodayTaskAPIView.as_view()),
    path('today/update/', UpdateTodayTaskAPIView.as_view()),

    # Manager
    path('manager/dashboard/', ManagerDashboardAPIView.as_view()),
    path('manager/today/', ManagerTodayTasksAPIView.as_view()),
    path('manager/task/<int:task_id>/update/', ManagerUpdateTaskStatusAPIView.as_view()),

    # Reminder
    path('reminders/', ReminderListAPIView.as_view()),
    path('reminders/create/', CreateReminderAPIView.as_view()),
]
