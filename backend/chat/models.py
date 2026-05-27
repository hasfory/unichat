from django.db import models
from django.conf import settings
 
 
class Message(models.Model):
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_messages',
        verbose_name='Відправник'
    )
    receiver = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='received_messages',
        verbose_name='Отримувач'
    )
    text = models.TextField(verbose_name='Текст повідомлення')
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
 
    class Meta:
        verbose_name = 'Повідомлення'
        verbose_name_plural = 'Повідомлення'
        ordering = ['created_at']
 
    def __str__(self):
        return f'{self.sender} → {self.receiver}: {self.text[:40]}'
 
    @property
    def response_time_minutes(self):
        """Час між повідомленням і відповіддю"""
        try:
            prev = Message.objects.filter(
                sender=self.receiver,
                receiver=self.sender,
                created_at__lt=self.created_at
            ).latest('created_at')
            delta = self.created_at - prev.created_at
            return round(delta.total_seconds() / 60)
        except Message.DoesNotExist:
            return None
        
class GroupChat(models.Model):
    name = models.CharField(max_length=255)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_chats'
    )
    members = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name='group_chats'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class GroupMessage(models.Model):
    chat = models.ForeignKey(
        GroupChat,
        on_delete=models.CASCADE,
        related_name='messages'
    )
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='group_messages'
    )
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']