import numpy as np
from sklearn.ensemble import RandomForestRegressor
from chat.models import Message
from django.db.models import Q
from django.utils import timezone
from datetime import timedelta

def predict_response_time(teacher, msg_length=50):
    dialogs = Message.objects.filter(
        Q(sender=teacher) | Q(receiver=teacher)
    ).order_by('created_at')

    X = [] # змінні (час, день тижня, вихідний, довжина повідомлення)
    y = [] # що ми прогнозуємо (час очікування у хвилинах)

    last_student_msg_time = {}
    last_student_msg_len = {}

    for msg in dialogs:
        if msg.sender.role == 'student' and msg.receiver == teacher:
            if msg.sender.id not in last_student_msg_time:
                last_student_msg_time[msg.sender.id] = msg.created_at
                last_student_msg_len[msg.sender.id] = len(msg.text)
                
        elif msg.sender == teacher and msg.receiver.role == 'student':
            student_id = msg.receiver.id
            if student_id in last_student_msg_time:
                student_time = last_student_msg_time[student_id]
                wait_minutes = (msg.created_at - student_time).total_seconds() / 60.0

                hour = student_time.hour
                day = student_time.weekday()
                is_weekend = 1 if day >= 5 else 0
                length = last_student_msg_len[student_id]

                X.append([hour, day, is_weekend, length])
                y.append(wait_minutes)

                del last_student_msg_time[student_id]
                del last_student_msg_len[student_id]

    if len(X) < 3:
        return None 

    model = RandomForestRegressor(n_estimators=30, random_state=42)
    model.fit(X, y)

    now = timezone.now()
    current_hour = now.hour
    current_day = now.weekday()
    current_is_weekend = 1 if current_day >= 5 else 0

    # Просимо модель вгадати час відповіді на основі поточних умов
    X_pred = [[current_hour, current_day, current_is_weekend, msg_length]]
    predicted_minutes = model.predict(X_pred)[0]

    return predicted_minutes