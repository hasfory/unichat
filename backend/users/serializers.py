import re
from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['id', 'email', 'full_name', 'role', 'group', 'password']

    def validate_password(self, value):
        if (len(value) < 6 or 
            not re.search(r'[a-zA-Z]', value) or 
            not re.search(r'\d', value) or 
            not re.search(r'[!%,]', value)):
            
            raise serializers.ValidationError(
                "Пароль має бути мінімум 6 символів, містити хоча б одну латинську літеру, цифру та спецсимвол (!, %, ,)."
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        validated_data['username'] = validated_data['email'].split('@')[0]
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

class UserSerializer(serializers.ModelSerializer):
    initials = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = ['id', 'email', 'full_name', 'role', 'group', 'avatar_color', 'initials']