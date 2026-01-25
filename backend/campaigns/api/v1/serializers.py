

# serializers.py
from rest_framework import serializers
from campaigns.models import Campaign, TwitterPost, InstagramPost, TikTokPost, PostPlaygroundSession, PostPromptHistory, PlaygroundMedia, PostVersion
from socialaccounts.models import Account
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
    playground_session_id = serializers.SerializerMethodField()  # 👈 add this field
    reviewer_details = serializers.SerializerMethodField()
    no_of_attachments = serializers.SerializerMethodField()
   

    class Meta(BasePostSerializer.Meta):
        model = TwitterPost
        fields = BasePostSerializer.Meta.fields + [
            "media_url",
            "analytics",
            "title",
            "media_files",
            "review_comment",
            "playground_session_id",  # 👈 add this field
            "reviewer_details",
        ]

    # def get_media_files(self, obj):
    #     # Simply return the stored URLs
    #     media_list = []
    #     for m in obj.media_files.all():
    #         media_list.append({
    #             "id": m.id,
    #             "url": m.s3_url  # use the stored S3 URL
    #         })
    #     return media_list

    def get_media_files(self, obj):
        """
        Return media files linked to the associated playground session (if exists).
        """
        try:
            if hasattr(obj, "version") and obj.version and obj.version.playground:
                playground = obj.version.playground
                media_qs = PlaygroundMedia.objects.filter(playground=playground)
                return [
                    {
                        "id": m.id,
                        "url": m.s3_url,
                        "type": m.media_type,
                    }
                    for m in media_qs
                ]

            # fallback — media directly attached to TwitterPost (if no playground)
            return [
                {
                    "id": m.id,
                    "url": m.s3_url,
                    "type": m.media_type,
                }
                for m in obj.media_files.all()
            ]
        except Exception:
            return []
        
    def get_no_of_attachments(self, obj):
        """
        Returns the number of media files attached.
        """
        try:
            if hasattr(obj, "version") and obj.version and obj.version.playground:
                playground = obj.version.playground
                return PlaygroundMedia.objects.filter(playground=playground).count()
            
            return obj.media_files.count()
        except Exception:
            return 0

    def get_analytics(self, obj):
        return {
            "likes": obj.likes,
            "retweets": obj.retweets,
            "replies": obj.replies,
        }
    
    def get_playground_session_id(self, obj):  # 👈 add this method
        try:
            if hasattr(obj, "version") and obj.version and obj.version.playground:
                return obj.version.playground.id
            return None
        except Exception:
            return None
        
    def get_reviewer_details(self, obj):
        reviewer = obj.reviewer
        if not reviewer:
            return None
        account = Account.objects.filter(user=reviewer).first()
        return{
            "account_image": getattr(account, "account_image", None),
            "account_name": reviewer.name or reviewer.email,
            "role": reviewer.role.name if reviewer.role else None,
            # "comment_time": obj.created_at.isoformat() if obj.created_at else None,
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
    
    def get_presigned_url(self, obj):
        if obj.s3_url:
            return get_presigned_url(obj.file.name)
        return None
   
class PostVersionSerializer(serializers.ModelSerializer):
    author = serializers.CharField(source='author.name', read_only=True)
    media_files = PlaygroundMediaSerializer(many=True, read_only=True)
    class Meta:
        model = PostVersion
        fields = [
            "id",
            "version_number",
            "content",
            "created_at",
            "author",
            "title",
            "media_files",
        ]

class PostPromptHistorySerializer(serializers.ModelSerializer):
    version_number = serializers.SerializerMethodField()
    version_id = serializers.IntegerField(source='version.id', read_only=True)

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
            "version_id",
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

class PostPlaygroundSessionSerializer1(serializers.ModelSerializer):
    session_id = serializers.IntegerField(source="id")
    account_id = serializers.IntegerField(source="account.id", allow_null=True)
    media_files = serializers.SerializerMethodField()
    prompt_history = PostPromptHistorySerializer(many=True, read_only=True)
    selected_response = serializers.SerializerMethodField()
    # post_id = serializers.SerializerMethodField()
    class Meta:
        model = PostPlaygroundSession
        fields = [
            "session_id",
            "account_id",
            "media_files",
            "prompt_history",
            "selected_response",
        ]

    # def get_media_files(self, obj):
    #     """Return media files from the latest post version."""
    #     latest_version = obj.post_versions.order_by("-created_at").first()
    #     # latest_version = obj.post_versions.filter(published_twitter_post__isnull=False).order_by("-created_at").first()
    #     if not latest_version:
    #         latest_version = obj.post_versions.order_by("-created_at").first()
    #     if not latest_version:
    #         return []
    #     return [
    #         {
    #             "id": media.id,
    #             "file": {"type": f"{media.media_type}/", "name": "dummy"},
    #             "url": media.s3_url,
    #             # "media_type": media.media_type,
    #         }
    #         for media in latest_version.media_files.all()
    #     ]

    def get_media_files(self, obj):
        """
        Return all media files linked directly to this playground session.
        """
        try:
            # Get all media belonging to the playground session
            media_qs = PlaygroundMedia.objects.filter(playground=obj)
            return [
                {
                    "id": media.id,
                    "file": {"type": f"{media.media_type}/", "name": media.name},
                    "url": media.s3_url,
                }
                for media in media_qs
            ]
        except Exception:
            return []


    # def get_selected_response(self, obj):
    #     """Return the latest prompt as selected_response."""
    #     last_prompt = obj.prompt_history.order_by("-created_at").first()
    #     if not last_prompt:
    #         return None
    #     return PostPromptHistorySerializer(last_prompt).data
    def get_selected_response(self, obj):
        """
        Return the latest prompt as selected_response for the selected version.
        """
        # Get the latest version linked to a published post, fallback to latest version
        latest_version = obj.post_versions.filter(published_twitter_post__isnull=False).order_by("-created_at").first() \
                        or obj.post_versions.order_by("-created_at").first()

        if not latest_version:
            return None

        # Get the latest prompt for this version
        last_prompt = latest_version.prompts.order_by("-created_at").first()
        if not last_prompt:
            return None

        data = PostPromptHistorySerializer(last_prompt).data
        # Add version info
        data["version_number"] = latest_version.version_number
        data["version_id"] = latest_version.id
        return data

    
 