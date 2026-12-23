from django.db import models
from users.models import User
from projects.models import Project

class ManagerRequest(models.Model):

    REQUEST_TYPES = (
        ('BUDGET', 'Budget Increase'),
        ('TIME', 'Timeline Extension'),
        ('MEMBER', 'Add Member'),
    )

    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    )

    title = models.CharField(max_length=255)     # e.g., Budget Increase
    subject = models.TextField()

    request_type = models.CharField(max_length=10, choices=REQUEST_TYPES)

    count = models.IntegerField(null=True, blank=True)
    # BUDGET → amount (15000)
    # TIME → weeks (2)

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='manager_requests'
    )   # Project name automatically link aagum

    requested_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='manager_requests'
    )   # Manager name

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    director_comment = models.TextField(blank=True, null=True)

    is_urgent = models.BooleanField(default=False)   # 🔹 UI-la "Urgent" tag

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} - {self.status}"
