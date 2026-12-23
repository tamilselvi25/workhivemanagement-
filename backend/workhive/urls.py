"""
URL configuration for workhive project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from rest_framework_simplejwt.views import (
    TokenRefreshView,
)
from users.jwt_views import EmailTokenObtainPairView

urlpatterns = [
    path('admin/', admin.site.urls),

    # Users & Auth
    path('api/users/', include('users.urls')),
    path('api/token/', EmailTokenObtainPairView.as_view(), name='token_obtain_pair'),

    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Other apps
    path('api/teams/', include('teams.urls')),
    path('api/projects/', include('projects.urls')),
    path('api/requests/', include('requests.urls')),
    path('api/leaves/', include('leaves.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/employee-files/', include('employee_files.urls')),
    path('api/tasks/', include('tasks.urls')),
    path('api/chatbot/', include('chatbot.urls')),

]



if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)


