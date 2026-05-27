from django.urls import path
from .views import MyStatsView, ActivityView, TeacherRatingView, PredictResponseTimeView

urlpatterns = [
    path('me/', MyStatsView.as_view(), name='analytics-me'),
    path('activity/', ActivityView.as_view(), name='analytics-activity'),
    path('teachers/', TeacherRatingView.as_view(), name='analytics-teachers'),
    path('predict/<int:teacher_id>/', PredictResponseTimeView.as_view(), name='analytics-predict'),
]