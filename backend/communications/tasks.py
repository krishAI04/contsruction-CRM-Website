from celery import shared_task
from django.contrib.auth import get_user_model

from .models import EmailMessage
from .services import EmailService


@shared_task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_kwargs={"max_retries": 3})
def send_email_message_task(self, email_message_id, user_id=None):
    email_message = EmailMessage.objects.select_related("lead").get(id=email_message_id)
    user = None
    if user_id:
        user = get_user_model().objects.filter(id=user_id).first()
    EmailService.send_queued_email(email_message, user)
    return {"email_message_id": email_message.id, "status": email_message.status}
