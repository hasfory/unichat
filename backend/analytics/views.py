from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.utils import timezone
from datetime import timedelta
from chat.models import Message
from users.models import User

class TeacherRatingView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        teachers = User.objects.filter(role='teacher')
        result = []
        for teacher in teachers:
            msgs = Message.objects.filter(
                Q(sender=teacher) | Q(receiver=teacher)
            )
            student_ids = set(
                msgs.exclude(sender=teacher).values_list('sender_id', flat=True)
            )
            result.append({
                'id': teacher.id,
                'full_name': teacher.full_name,
                'initials': teacher.initials,
                'avatar_color': teacher.avatar_color,
                'subject': teacher.subject,
                'group': teacher.group,
                'total_messages': msgs.count(),
                'unique_students': len(student_ids),
            })
        result.sort(key=lambda x: x['unique_students'], reverse=True)
        return Response(result)

class ActivityView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = timezone.now().date()
        data = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            count = Message.objects.filter(created_at__date=day).count()
            data.append({
                'date': day.strftime('%d.%m'),
                'day': ['Пн','Вт','Ср','Чт','Пт','Сб','Нд'][day.weekday()],
                'count': count,
            })
        return Response(data)

class MyStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        me = request.user
        my_msgs = Message.objects.filter(Q(sender=me) | Q(receiver=me))
        contacts = set(
            list(my_msgs.exclude(sender=me).values_list('sender_id', flat=True)) +
            list(my_msgs.exclude(receiver=me).values_list('receiver_id', flat=True))
        )
        today = timezone.now().date()
        return Response({
            'total_messages': my_msgs.count(),
            'unique_contacts': len(contacts),
            'today_messages': my_msgs.filter(created_at__date=today).count(),
        })