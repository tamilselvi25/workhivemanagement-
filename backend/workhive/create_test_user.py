from users.models import User
if not User.objects.filter(email='test@example.com').exists():
    User.objects.create_superuser(email='test@example.com', password='password123', full_name='Test Admin', role='ADMIN', tag_code='TEST001')
    print("User created")
else:
    print("User exists")
