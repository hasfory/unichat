from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Q
from .serializers import RegisterSerializer, UserSerializer
from .models import User
from chat.models import Message

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '').lower()
        password = request.data.get('password', '')
        try:
            user_obj = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({'error': 'Невірна пошта або пароль'},
                            status=status.HTTP_401_UNAUTHORIZED)
        if not user_obj.check_password(password):
            return Response({'error': 'Невірна пошта або пароль'},
                            status=status.HTTP_401_UNAUTHORIZED)
        refresh = RefreshToken.for_user(user_obj)
        return Response({
            'user': UserSerializer(user_obj).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        })


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class UsersListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserSerializer

    def get_queryset(self):
        return User.objects.exclude(id=self.request.user.id)

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        data = serializer.data

        me = request.user

        for item in data:
            u_id = item['id']
            
            last_msg = Message.objects.filter(
                Q(sender_id=me.id, receiver_id=u_id) | Q(sender_id=u_id, receiver_id=me.id)
            ).order_by('-created_at').first()

            unread_count = Message.objects.filter(
                sender_id=u_id, receiver_id=me.id, is_read=False
            ).count()

            item['last_msg_time'] = last_msg.created_at.isoformat() if last_msg else ''
            item['unread_count'] = unread_count

        data.sort(key=lambda x: x['last_msg_time'], reverse=True)

        return Response(data)