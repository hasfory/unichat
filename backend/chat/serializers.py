from rest_framework import serializers
from .models import Message
from users.serializers import UserSerializer
 
class MessageSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)
    receiver = UserSerializer(read_only=True)
    receiver_id = serializers.IntegerField(write_only=True)
 
    class Meta:
        model = Message
        fields = ['id', 'sender', 'receiver', 'receiver_id',
                  'text', 'created_at', 'is_read']
 
    def create(self, validated_data):
        validated_data['sender'] = self.context['request'].user
        return super().create(validated_data)