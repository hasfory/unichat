from django.db import models
from django.conf import settings
 
 
class AnalyticsEvent(models.Model):
    EVENT_TYPES = [
        ('message_sent', 'Повідомлення надіслано'),
        ('login', 'Вхід у систему'),
        ('chat_opened', 'Відкрито чат'),
    ]
 
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='events'
    )
    event_type = models.CharField(max_length=30, choices=EVENT_TYPES)
    created_at = models.DateTimeField(auto_now_add=True)
    metadata = models.JSONField(default=dict, blank=True)
 
    class Meta:
        ordering = ['-created_at']
 
    def __str__(self):
        return f'{self.user} — {self.event_type} — {self.created_at:%d.%m.%Y %H:%M}'