from django.urls import path
from .views import (
    CreateProjectAPIView,
    AssignProjectToTeamAPIView,
    ManagerTeamsListAPIView,
    ManagerProjectsAPIView,
    DirectorProjectListAPIView,
    EmployeeProjectListAPIView,
    UpdateProjectStatusAPIView
)

urlpatterns = [
    path('create/', CreateProjectAPIView.as_view(), name='create-project'),
    path(
        '<int:project_id>/assign-team/',
        AssignProjectToTeamAPIView.as_view(),
        name='assign-project-team'
    ),
    path(
        'manager/teams/',
        ManagerTeamsListAPIView.as_view(),
        name='manager-teams'
    ),
     path('manager/projects/', ManagerProjectsAPIView.as_view()),
     path('director/projects/', DirectorProjectListAPIView.as_view()),
     path('employee/projects/', EmployeeProjectListAPIView.as_view()),
     path('<int:project_id>/status/', UpdateProjectStatusAPIView.as_view()),

]

