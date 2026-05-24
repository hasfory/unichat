from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.db.models import Q
from .models import Message
from .serializers import MessageSerializer
 
class ConversationView(APIView):
    permission_classes = [IsAuthenticated]
 
    def get(self, request, user_id):
        me = request.user
        messages = Message.objects.filter(
            Q(sender=me, receiver_id=user_id) |
            Q(sender_id=user_id, receiver=me)
        ).order_by('created_at')
        messages.filter(receiver=me, is_read=False).update(is_read=True)
        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data)
 
    def post(self, request, user_id):
        data = request.data.copy()
        data['receiver_id'] = user_id
        serializer = MessageSerializer(data=data, context={'request': request})
        if serializer.is_valid():
            msg = serializer.save()
            from analytics.models import AnalyticsEvent
            AnalyticsEvent.objects.create(
                user=request.user,
                event_type='message_sent',
                metadata={'receiver_id': user_id}
            )
            return Response(MessageSerializer(msg).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)