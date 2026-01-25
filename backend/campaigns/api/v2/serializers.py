from rest_framework import serializers
from campaigns.models import Campaign
from campaigns.models import (
    Campaign, PostPlaygroundSession, PostVersion,
    TwitterPost, InstagramPost, TikTokPost, Account
)
class CampaignSerializer(serializers.ModelSerializer):
    account_name = serializers.SerializerMethodField()
    profile_image = serializers.SerializerMethodField()
    class Meta:
        model = Campaign
        fields = '__all__'

    def get_account_name(self, obj):
        return obj.account.social_username if obj.account else None

    def get_profile_image(self, obj):
        return obj.account.profile_image_url if obj.account else None



class CampaignSerializer1(serializers.ModelSerializer):
    class Meta:
        model = Campaign
        fields = '__all__'
        read_only_fields = ['created_by', 'brand']

# Simple serializers for nested read-only data
# class PostVersionSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = PostVersion
#         fields = ['id', 'version_number', 'title', 'content', 'created_at', 'tone', 'mood']
#         read_only_fields = fields


# class PostPlaygroundSessionSerializer(serializers.ModelSerializer):
#     latest_version = PostVersionSerializer(
#         source='post_versions.order_by("-created_at").first',
#         read_only=True
#     )
#     platform = serializers.CharField(source='account.social_platform', read_only=True)
#     account_username = serializers.CharField(source='account.social_username', read_only=True)

#     class Meta:
#         model = PostPlaygroundSession
#         fields = [
#             'id', 'topic', 'description', 'scheduled_time', 'platform',
#             'account_username', 'latest_version'
#         ]
#         read_only_fields = fields

# # List & Detail
# class CampaignListSerializer(serializers.ModelSerializer):
#     total_generated_posts = serializers.SerializerMethodField()
#     status_display = serializers.CharField(source='get_status_display', read_only=True)

#     class Meta:
#         model = Campaign
#         fields = [
#             'id', 'name', 'goal', 'start_date', 'end_date',
#             'status', 'status_display', 'post_count', 'number_of_posts',
#             'total_generated_posts', 'created_at'
#         ]

#     def get_total_generated_posts(self, obj):
#         return obj.post_playground_sessions.count()
    

# class CampaignDetailSerializer(serializers.ModelSerializer):
#     posts = PostPlaygroundSessionSerializer(
#         source='post_playground_sessions',
#         many=True,
#         read_only=True
#     )
#     status_display = serializers.CharField(source='get_status_display', read_only=True)
#     brand_name = serializers.CharField(source='brand.brand_name', read_only=True)

#     class Meta:
#         model = Campaign
#         fields = [
#             'id', 'name', 'goal', 'start_date', 'end_date', 'account',
#             'target_audience', 'location', 'time', 'status', 'status_display',
#             'post_count', 'number_of_posts', 'sumary', 'created_by',
#             'created_at', 'brand', 'brand_name', 'posts'
#         ]
#         read_only_fields = ['created_by', 'brand', 'post_count', 'created_at']


# # Special serializer for AI campaign + post generation
# class CampaignCreateWithPostsSerializer(serializers.Serializer):
#     name = serializers.CharField(max_length=255)
#     goal = serializers.CharField(allow_blank=True, required=False)
#     sumary = serializers.CharField(allow_blank=True, required=False)
#     start_date = serializers.DateTimeField()  # Keep full datetime
#     end_date = serializers.DateTimeField()
#     number_of_posts = serializers.IntegerField(min_value=1, default=1)
#     platform = serializers.ChoiceField(choices=["twitter", "instagram", "tiktok"])
#     account_id = serializers.IntegerField()
#     target_audience = serializers.CharField(allow_blank=True, required=False)
#     location = serializers.CharField(allow_blank=True, required=False)
#     time = serializers.TimeField(required=False, allow_null=True)