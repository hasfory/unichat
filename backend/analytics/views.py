from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta
from chat.models import Message
from .ml_service import predict_response_time

User = get_user_model()

class PredictResponseTimeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, teacher_id):
        try:
            teacher = User.objects.get(id=teacher_id, role='teacher')
        except User.DoesNotExist:
            return Response({'error': 'Викладача не знайдено'}, status=404)

        msg_length = int(request.GET.get('length', 50))
        pred_minutes = predict_response_time(teacher, msg_length)

        if pred_minutes is None:
            return Response({'text': 'Викладач'})

        pred_minutes = int(pred_minutes)
        if pred_minutes < 5:
            text = "Прогноз: відповість майже миттєво ⚡"
        elif pred_minutes < 60:
            text = f"Прогноз: відповість через ~{pred_minutes} хв"
        else:
            expected_time = timezone.localtime(timezone.now()) + timedelta(minutes=pred_minutes)
            now_local = timezone.localtime(timezone.now())
            time_str = expected_time.strftime("%H:%M")
            
            if expected_time.date() == now_local.date():
                text = f"Прогноз: відповість сьогодні о ~{time_str}"
            elif expected_time.date() == (now_local + timedelta(days=1)).date():
                text = f"Прогноз: відповість завтра о ~{time_str}"
            else:
                text = f"Прогноз: відповість {expected_time.strftime('%d.%m о %H:%M')}"

        return Response({'text': text})

class TeacherRatingView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        teachers = User.objects.filter(role='teacher')
        result = []
        for teacher in teachers:
            popularity = Message.objects.filter(receiver=teacher, sender__role='student').count()
            dialogs = Message.objects.filter(Q(sender=teacher) | Q(receiver=teacher)).order_by('created_at')

            response_times = []
            last_student_msg_time = {}

            for msg in dialogs:
                if msg.sender.role == 'student' and msg.receiver == teacher:
                    if msg.sender.id not in last_student_msg_time:
                        last_student_msg_time[msg.sender.id] = msg.created_at
                elif msg.sender == teacher and msg.receiver.role == 'student':
                    student_id = msg.receiver.id
                    if student_id in last_student_msg_time:
                        wait_time = (msg.created_at - last_student_msg_time[student_id]).total_seconds()
                        response_times.append(wait_time)
                        del last_student_msg_time[student_id]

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
        my_sent_msgs = Message.objects.filter(sender=me)
        total_sent = my_sent_msgs.count()
        today = timezone.now().date()
        today_sent = my_sent_msgs.filter(created_at__date=today).count()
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
                break

        return Response({
            'total_sent': total_sent,
            'today_sent': today_sent,
            'top_teacher': top_teacher or {'name': 'Немає', 'count': 0},
            'top_student': top_student or {'name': 'Немає', 'count': 0},
        })