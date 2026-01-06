

# serializers.py
from rest_framework import serializers
from campaigns.models import Campaign, TwitterPost, InstagramPost, TikTokPost, PostPlaygroundSession, PostPromptHistory, PlaygroundMedia, PostVersion

import boto3
from django.conf import settings

def get_presigned_url(file_path, expiration=3600):
    s3 = boto3.client(
        's3',
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.AWS_S3_REGION_NAME
    )
    url = s3.generate_presigned_url(
        ClientMethod='get_object',
        Params={
            'Bucket': settings.AWS_STORAGE_BUCKET_NAME,
            'Key': file_path
        },
        ExpiresIn=expiration
    )
    return url

# Base serializer for shared fields
class BasePostSerializer(serializers.ModelSerializer):
    account_name = serializers.CharField(source='account.social_username', read_only=True)
    account_image = serializers.CharField(source='account.profile_image_url', read_only=True)
    user_name = serializers.CharField(source='account.account_holder_name', read_only=True)
    class Meta:
        fields = [
            'id',
            'campaign',
            'content',
            'account',
            # 'scheduled_time',
            'status',
            # 'time_zone',
            'created_at',
            'user_name',
            'account_name',
            'account_image',
        ]
        read_only_fields = ['id', 'created_at']


# ----------------------------
# PLATFORM-SPECIFIC SERIALIZERS
# ----------------------------

# class TwitterPostSerializer(BasePostSerializer):
#     analytics = serializers.SerializerMethodField()
#     title = serializers.CharField(source='version.title', read_only=True)
#     media_files = serializers.SerializerMethodField()
#     class Meta(BasePostSerializer.Meta):
#         model = TwitterPost
#         fields = BasePostSerializer.Meta.fields + [
#             "media_url",
#             # "thread_count",
#             "analytics",
#             "title",
#             "media_files",
       
#         ]
#     def get_media_files(self, obj):
#         import boto3
#         from django.conf import settings

#         s3 = boto3.client(
#             's3',
#             aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
#             aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
#             region_name=settings.AWS_S3_REGION_NAME
#         )

#         media_list = []
#         for m in obj.media_files.all():
#             url = s3.generate_presigned_url(
#                 ClientMethod='get_object',
#                 Params={
#                     'Bucket': settings.AWS_STORAGE_BUCKET_NAME,
#                     'Key': m.file.name,
#                 },
#                 ExpiresIn=86400 
#             )
#             media_list.append({"id": m.id, "url": url})
#         return media_list

#     def get_analytics(self, obj):
#         return {
#             # "impressions": obj.impressions,
#             # "engagements": obj.engagements,
#             "likes": obj.likes,
#             "retweets": obj.retweets,
#             "replies": obj.replies,
#             # "link_clicks": obj.link_clicks,
#         }
class TwitterPostSerializer(BasePostSerializer):
    analytics = serializers.SerializerMethodField()
    title = serializers.CharField(source='version.title', read_only=True)
    media_files = serializers.SerializerMethodField()

    class Meta(BasePostSerializer.Meta):
        model = TwitterPost
        fields = BasePostSerializer.Meta.fields + [
            "media_url",
            "analytics",
            "title",
            "media_files",
         "review_comment",
        ]

    def get_media_files(self, obj):
        # Simply return the stored URLs
        media_list = []
        for m in obj.media_files.all():
            media_list.append({
                "id": m.id,
                "url": m.s3_url  # use the stored S3 URL
            })
        return media_list

    def get_analytics(self, obj):
        return {
            "likes": obj.likes,
            "retweets": obj.retweets,
            "replies": obj.replies,
        }


class InstagramPostSerializer(BasePostSerializer):
    class Meta(BasePostSerializer.Meta):
        model = InstagramPost
        fields = BasePostSerializer.Meta.fields + [
            'image_url',
            'caption',
            # analytics
            'impressions',
            'reach',
            'profile_visits',
            'website_clicks',
            'likes',
            'comments',
            'saves',
        ]


class TikTokPostSerializer(BasePostSerializer):
    class Meta(BasePostSerializer.Meta):
        model = TikTokPost
        fields = BasePostSerializer.Meta.fields + [
            'video_url',
            'sound_used',
            # analytics
            'views',
            'likes',
            'comments',
            'shares',
            'followers_gained',
        ]


class PlaygroundMediaSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlaygroundMedia
        fields = '__all__'
   
class PostVersionSerializer(serializers.ModelSerializer):
    author = serializers.CharField(source='author.name', read_only=True)
    class Meta:
        model = PostVersion
        fields = [
            "id",
            "version_number",
            "content",
            "created_at",
            "author",
            "title",
        ]

class PostPromptHistorySerializer(serializers.ModelSerializer):
    version_number = serializers.SerializerMethodField()

    class Meta:
        model = PostPromptHistory
        fields = [
            "id",
            "prompt",
            "response",
            "model_used",
            # "temperature",
            # "tokens_used",
            "created_at",
            "version_number",
        ]

    def get_version_number(self, obj):
        return obj.version.version_number if obj.version else None

class PostPlaygroundSessionSerializer(serializers.ModelSerializer):
    versions = PostVersionSerializer(many=True, read_only=True)
    media_files = PlaygroundMediaSerializer(many=True, read_only=True)
    prompt_history = PostPromptHistorySerializer(many=True, read_only=True)
    class Meta:
        model = PostPlaygroundSession
        fields = '__all__'