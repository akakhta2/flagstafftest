from rest_framework import serializers
from socialaccounts.models import SocialPlatform, Account

class SocialPlatformSerializer(serializers.Serializer):
    value = serializers.CharField()
    label = serializers.CharField()

    
class AccountSerializer(serializers.ModelSerializer):

    managed_by = serializers.CharField(source='managed_by.name', read_only=True)
    class Meta:
        model = Account
        fields = [
            'id',
            'social_platform',
            'social_username',
            'social_user_id',
            'managed_by',
            'profile_image_url',
            'account_holder_name',
        ]
        read_only_fields = ['id', 'managed_by', 'user']