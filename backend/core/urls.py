from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from users.views import RegisterView, LoginView, MeView, UsersListView
from chat.views import ConversationView
from analytics.views import TeacherRatingView, ActivityView, MyStatsView
 
urlpatterns = [
    path('admin/', admin.site.urls),
    # Auth
    path('api/auth/register/', RegisterView.as_view()),
    path('api/auth/login/', LoginView.as_view()),
    path('api/auth/refresh/', TokenRefreshView.as_view()),
    path('api/auth/me/', MeView.as_view()),
    # Users
    path('api/users/', UsersListView.as_view()),
    # Chat
    path('api/chat/<int:user_id>/', ConversationView.as_view()),
    # Analytics
    path('api/analytics/teachers/', TeacherRatingView.as_view()),
    path('api/analytics/activity/', ActivityView.as_view()),
    path('api/analytics/me/', MyStatsView.as_view()),
]