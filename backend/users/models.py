from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ('student', 'Студент'),
        ('teacher', 'Викладач'),
    ]

    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=255, verbose_name='ПІБ')
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='student')
    group = models.CharField(max_length=50, verbose_name='Група', blank=True)
    avatar_color = models.CharField(max_length=7, default='#6C5CE7')

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'full_name']

    class Meta:
        verbose_name = 'Користувач'
        verbose_name_plural = 'Користувачі'

    def __str__(self):
        return f'{self.full_name} ({self.role})'

    @property
    def initials(self):
        parts = self.full_name.strip().split()
        if len(parts) >= 2:
            return (parts[0][0] + parts[1][0]).upper()
        return self.full_name[:2].upper()