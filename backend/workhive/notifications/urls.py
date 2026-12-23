from django.urls import path
from .views import MyNotificationsAPIView, CreateNotificationAPIView
from .views import MarkNotificationReadAPIView
from .views import UnreadNotificationCountAPIView, MarkAllNotificationsReadAPIView
urlpatterns = [
    path('my/', MyNotificationsAPIView.as_view()),
 
   path('create/', CreateNotificationAPIView.as_view()),
   path('read/<int:notification_id>/', MarkNotificationReadAPIView.as_view()),
   path('count/', UnreadNotificationCountAPIView.as_view()),
   path('mark-all-read/', MarkAllNotificationsReadAPIView.as_view()),

]


