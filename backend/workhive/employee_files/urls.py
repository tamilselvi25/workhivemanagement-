from django.urls import path
from .views import (
    UploadEmployeeFileAPIView,
    MyEmployeeFilesAPIView,
    DeleteEmployeeFileAPIView,
)

urlpatterns = [
    # Upload a new file (Employee)
    path('upload/', UploadEmployeeFileAPIView.as_view(), name='employee-file-upload'),

    # View my uploaded files (Employee)
    path('my-files/', MyEmployeeFilesAPIView.as_view(), name='employee-my-files'),

    # Delete my uploaded file (Employee)
    path('delete/<int:pk>/', DeleteEmployeeFileAPIView.as_view(), name='employee-file-delete'),
]
