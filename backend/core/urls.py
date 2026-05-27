from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from users.views import RegisterView, LoginView, MeView, UsersListView
from chat.views import ConversationView, GroupChatListView, GroupMessageView
from analytics.views import TeacherRatingView, ActivityView, MyStatsView
from chat.views import GroupChatListView, GroupMessageView
from analytics.views import TeacherRatingView, ActivityView, MyStatsView, PredictResponseTimeView
 
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/register/', RegisterView.as_view()),
    path('api/auth/login/', LoginView.as_view()),
    path('api/auth/refresh/', TokenRefreshView.as_view()),
    path('api/auth/me/', MeView.as_view()),
    path('api/users/', UsersListView.as_view()),
    path('api/chat/<int:user_id>/', ConversationView.as_view()),
    path('api/groups/', GroupChatListView.as_view()),
    path('api/groups/<int:chat_id>/', GroupMessageView.as_view()),
    path('api/analytics/teachers/', TeacherRatingView.as_view()),
    path('api/analytics/activity/', ActivityView.as_view()),
    path('api/analytics/me/', MyStatsView.as_view()),
    path('api/analytics/predict/<int:teacher_id>/', PredictResponseTimeView.as_view()),
]

