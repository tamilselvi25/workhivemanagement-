from .models import Notification

def create_notification(sender, receiver, message):
    Notification.objects.create(
        sender=sender,
        receiver=receiver,
        message=message
    )
