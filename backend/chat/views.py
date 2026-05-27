from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.db.models import Q
from .models import Message, GroupChat, GroupMessage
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


class GroupChatListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        chats = GroupChat.objects.filter(members=request.user)
        result = []
        for chat in chats:
            result.append({
                'id': chat.id,
                'name': chat.name,
                'created_by': chat.created_by.id,
                'members': [{'id': m.id, 'full_name': m.full_name} for m in chat.members.all()],
            })
        return Response(result)

    def post(self, request):
        name = request.data.get('name', '')
        member_ids = request.data.get('members', [])
        if not name:
            return Response({'error': 'Назва обовʼязкова'}, status=400)
        chat = GroupChat.objects.create(
            name=name,
            created_by=request.user
        )
        chat.members.add(request.user)
        for mid in member_ids:
            chat.members.add(mid)
        return Response({'id': chat.id, 'name': chat.name})


class GroupMessageView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, chat_id):
        chat = GroupChat.objects.get(id=chat_id)
        if not chat.members.filter(id=request.user.id).exists():
            return Response({'error': 'Немає доступу'}, status=403)
        messages = chat.messages.all()
        result = [{
            'id': m.id,
            'sender': {'id': m.sender.id, 'full_name': m.sender.full_name},
            'text': m.text,
            'created_at': m.created_at,
        } for m in messages]
        return Response(result)

    def post(self, request, chat_id):
        chat = GroupChat.objects.get(id=chat_id)
        if not chat.members.filter(id=request.user.id).exists():
            return Response({'error': 'Немає доступу'}, status=403)
        msg = GroupMessage.objects.create(
            chat=chat,
            sender=request.user,
            text=request.data.get('text', '')
        )
        return Response({
            'id': msg.id,
            'sender': {'id': msg.sender.id, 'full_name': msg.sender.full_name},
            'text': msg.text,
            'created_at': msg.created_at,
        })

    def delete(self, request, chat_id):
        chat = GroupChat.objects.get(id=chat_id)
        if chat.created_by == request.user:
            chat.delete()
            return Response({'message': 'Чат видалено'})
        if chat.members.filter(id=request.user.id).exists():
            chat.members.remove(request.user)
            return Response({'message': 'Ви вийшли з чату'})
        return Response({'error': 'Немає доступу'}, status=403)