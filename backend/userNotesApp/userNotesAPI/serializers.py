
from django.contrib.auth.hashers import make_password
from rest_framework import serializers
from .models import UserDetails, Note


class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = '__all__'
        read_only_fields = ['user']

class UserDetailsSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    notes = NoteSerializer(many=True, read_only=True)
    class Meta:
        model = UserDetails
        fields = '__all__'

    def create(self, validated_data):
        validated_data["password"] = make_password(validated_data["password"])
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if "password" in validated_data:
            validated_data["password"] = make_password(validated_data["password"])
        return super().update(instance, validated_data)

