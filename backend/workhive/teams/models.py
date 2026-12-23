from django.db import models
from users.models import User


class Team(models.Model):
    team_name = models.CharField(max_length=100)
    team_code = models.CharField(max_length=50, unique=True)

    managers = models.ManyToManyField(
        User,
        related_name='managed_teams',
        limit_choices_to={'role': 'MANAGER'}
    )

    members = models.ManyToManyField(
        User,
        related_name='team_members',
        limit_choices_to={'role': 'EMPLOYEE'}
    )

    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='created_teams'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.team_name
