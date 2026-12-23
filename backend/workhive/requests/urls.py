from django.urls import path
from .views import (
    CreateManagerRequestAPIView,
    DirectorDashboardView,
    DirectorApproveRejectAPIView
)

urlpatterns = [
    path('manager/request/', CreateManagerRequestAPIView.as_view(), name='create-manager-request'),
    path('director/dashboard/', DirectorDashboardView.as_view(), name='director-dashboard'),
    path('director/request/<int:request_id>/', DirectorApproveRejectAPIView.as_view(), name='director-approve-reject'),
]
