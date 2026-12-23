import os
import sys
import django

# Add the inner 'workhive' directory to sys.path where apps are located
sys.path.append(os.path.join(os.getcwd(), 'workhive'))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'workhive.settings')
django.setup()

# Now we can import directly as Django expects
from projects.models import Project
from requests.models import ManagerRequest

print("--- Data Verification ---")
print(f"Total Projects: {Project.objects.count()}")
print(f"Active Projects (status='ACTIVE'): {Project.objects.filter(status='ACTIVE').count()}")
print("Project Statuses found:", list(Project.objects.values_list('status', flat=True).distinct()))

print("\n--- Manager Requests ---")
print(f"Total Requests: {ManagerRequest.objects.count()}")
print(f"Pending Requests (status='PENDING'): {ManagerRequest.objects.filter(status='PENDING').count()}")
print("Request Statuses found:", list(ManagerRequest.objects.values_list('status', flat=True).distinct()))
