from django.urls import path
from .views import CreateTeamAPIView, DirectorTeamListAPIView, ManagerTeamListAPIView, ManagerTeamDetailAPIView, DirectorTeamDetailAPIView

urlpatterns = [
    path('create/', CreateTeamAPIView.as_view(), name='create-team'),
    path('director/teams/', DirectorTeamListAPIView.as_view()),
    path('director/teams/<int:pk>/', DirectorTeamDetailAPIView.as_view()),
    path('manager/teams/', ManagerTeamListAPIView.as_view(), name='manager-teams'),
    path('manager/teams/<int:pk>/', ManagerTeamDetailAPIView.as_view(), name='manager-team-detail'),
]
