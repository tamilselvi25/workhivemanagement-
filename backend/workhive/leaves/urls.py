from django.urls import path
from .views import (
    CreateLeaveRequestAPIView,
    LeaveListAPIView,
    LeaveStatusUpdateAPIView,
    LeaveDashboardAPIView,
)

urlpatterns = [
    path('create/', CreateLeaveRequestAPIView.as_view(), name='leave-create'),   # Employee apply
    path('', LeaveListAPIView.as_view()),                                       # List all
    path('dashboard/', LeaveDashboardAPIView.as_view()),                        # Cards
    path('<int:leave_id>/action/', LeaveStatusUpdateAPIView.as_view()),         # Approve / Reject
]
