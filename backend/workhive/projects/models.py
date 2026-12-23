from django.db import models
from users.models import User
from teams.models import Team

class Project(models.Model):

    STATUS_CHOICES = (
        ('ACTIVE', 'Active'),
        ('COMPLETED', 'Completed'),
        ('ON_HOLD', 'On Hold'),
        ('AT_RISK', 'At Risk'),   # 🔹 UI-la "At Risk" irukku, so add pannrom
    )

    title = models.CharField(max_length=255)   # Project Name (UI: Mobile App Redesign)
    description = models.TextField()

    deadline = models.DateField()
    review_on = models.DateField(null=True, blank=True)
    budget = models.DecimalField(max_digits=10, decimal_places=2)

    progress = models.IntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')

    files = models.FileField(upload_to='project_files/', null=True, blank=True)

    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='projects'
    )   # Manager name

    team = models.ForeignKey(
        Team,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='projects'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
