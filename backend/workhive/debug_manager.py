from users.models import User
from teams.models import Team
from tasks.models import DailyTask
import datetime

print("\n--- DIAGNOSTIC START ---")
managers = User.objects.filter(role='MANAGER')
print(f"Total Managers: {managers.count()}")

today = datetime.date.today()
print(f"Server Date: {today}")

for m in managers:
    print(f"\nManager: {m.email} ({m.full_name})")
    managed_teams = m.managed_teams.all()
    print(f"  Managed Teams: {[t.team_name for t in managed_teams]}")
    
    if not managed_teams.exists():
        print("  [!] ERROR: This manager has NO teams.")
        created_teams = Team.objects.filter(created_by=m)
        if created_teams.exists():
            print(f"  [!] Note: Created teams {[t.team_name for t in created_teams]} but is NOT assigned as manager relation.")
        continue

    member_ids = User.objects.filter(team_members__in=managed_teams).values_list('id', flat=True).distinct()
    members = User.objects.filter(id__in=member_ids)
    print(f"  Team Members: {[u.email for u in members]}")
    
    if not members.exists():
        print("  [!] ERROR: Teams have NO employee members.")
        continue

    # Tasks today
    tasks = DailyTask.objects.filter(user__id__in=member_ids, date=today)
    print(f"  DailyTasks Today ({today}): {tasks.count()}")
    for t in tasks:
        print(f"    -> {t.task_name} (Status: {t.status}, Hours: {t.hours}) User: {t.user.email}")

    # Tasks ANY day
    all_tasks = DailyTask.objects.filter(user__id__in=member_ids).order_by('-date')[:5]
    if all_tasks.exists():
        print("  Recent Tasks (Any Date):")
        for t in all_tasks:
            print(f"    -> {t.date}: {t.task_name} ({t.status}) User: {t.user.email}")
    else:
        print("  [!] No tasks found for these members ever.")

print("\n--- DIAGNOSTIC END ---")
