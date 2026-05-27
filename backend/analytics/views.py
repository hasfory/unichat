from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta
from chat.models import Message

User = get_user_model()

class TeacherRatingView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        teachers = User.objects.filter(role='teacher')
        result = []
        for teacher in teachers:
            # Рахуємо популярність (скільки повідомлень отримано від студентів)
            popularity = Message.objects.filter(
                receiver=teacher,
                sender__role='student'
            ).count()

            # Рахуємо середній час відповіді
            dialogs = Message.objects.filter(
                Q(sender=teacher) | Q(receiver=teacher)
            ).order_by('created_at')

            response_times = []
            last_student_msg_time = {}

            for msg in dialogs:
                if msg.sender.role == 'student' and msg.receiver == teacher:
                    # Студент написав викладачу
                    if msg.sender.id not in last_student_msg_time:
                        last_student_msg_time[msg.sender.id] = msg.created_at
                elif msg.sender == teacher and msg.receiver.role == 'student':
                    # Викладач відповів студенту
                    student_id = msg.receiver.id
                    if student_id in last_student_msg_time:
                        wait_time = (msg.created_at - last_student_msg_time[student_id]).total_seconds()
                        response_times.append(wait_time)
                        del last_student_msg_time[student_id] # Чекаємо наступного питання

            avg_time_sec = sum(response_times) / len(response_times) if response_times else 0

            if avg_time_sec == 0:
                avg_time_str = "Немає даних"
            elif avg_time_sec < 3600:
                mins = int(avg_time_sec // 60)
                avg_time_str = f"{mins} хв" if mins > 0 else "Миттєво"
            else:
                hours = int(avg_time_sec // 3600)
                mins = int((avg_time_sec % 3600) // 60)
                avg_time_str = f"{hours} год {mins} хв"

            result.append({
                'id': teacher.id,
                'full_name': teacher.full_name,
                'subject': teacher.group, 
                'popularity': popularity,
                'avg_response_time_sec': avg_time_sec,
                'avg_response_time': avg_time_str
            })

        return Response(result)

class ActivityView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Активність ТІЛЬКИ для поточного користувача за тиждень
        today = timezone.now().date()
        data = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            count = Message.objects.filter(sender=request.user, created_at__date=day).count()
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
        
        # 1. Всі надіслані мною повідомлення
        my_sent_msgs = Message.objects.filter(sender=me)
        total_sent = my_sent_msgs.count()
        
        # 2. Надіслані мною сьогодні
        today = timezone.now().date()
        today_sent = my_sent_msgs.filter(created_at__date=today).count()

        # Знаходимо найчастіших співрозмовників
        top_receivers = my_sent_msgs.values('receiver_id').annotate(msg_count=Count('id')).order_by('-msg_count')
        
        top_teacher = None
        top_student = None

        for item in top_receivers:
            receiver_id = item['receiver_id']
            count = item['msg_count']
            try:
                user = User.objects.get(id=receiver_id)
                if user.role == 'teacher' and not top_teacher:
                    top_teacher = {'name': user.full_name, 'count': count}
                elif user.role == 'student' and not top_student:
                    top_student = {'name': user.full_name, 'count': count}
            except User.DoesNotExist:
                continue

            if top_teacher and top_student:
                break # Знайшли обох, можемо зупинити цикл

        return Response({
            'total_sent': total_sent,
            'today_sent': today_sent,
            'top_teacher': top_teacher or {'name': 'Немає', 'count': 0},
            'top_student': top_student or {'name': 'Немає', 'count': 0},
        })