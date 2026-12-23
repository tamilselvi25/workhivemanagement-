from django.db import models
from django.conf import settings

class DailyTask(models.Model):
    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='daily_tasks'
    )

    task_name = models.CharField(max_length=255)   # Task Name
    description = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    date = models.DateField()   # Today date
    hours = models.DecimalField(max_digits=5, decimal_places=2, default=0.0) # Hours logged
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']   # Latest task first

    def __str__(self):
        return f"{self.user.email} - {self.task_name}"


class Reminder(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reminders'
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    reminder_time = models.CharField(max_length=100) # Storing as string for simplicity: "10:00 AM - 11:00 AM" or just "10:00 AM"
    participants = models.CharField(max_length=255, blank=True, null=True) # Reusing for "Days" or actual participants
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.email} - {self.title}"
