

from django.db import models
from django.utils import timezone
from tenants.models import BrandTenant as Brand
from users.models import User
from socialaccounts.models import Account


class Campaign(models.Model):
    brand = models.ForeignKey(Brand, on_delete=models.CASCADE, related_name='campaigns')
    name = models.CharField(max_length=255)
    goal = models.TextField(blank=True, null=True)
    start_date = models.DateField(default=timezone.now)
    end_date = models.DateField(blank=True, null=True)
    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name='campaigns', null=True, blank=True)
    target_audience = models.TextField(blank=True, null=True)
    post_count = models.IntegerField(default=0)
    location = models.CharField(max_length=255, blank=True, null=True)
    time = models.TimeField(blank=True, null=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="created_campaigns")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.brand.brand_name})"


class BasePost(models.Model):
    STATUS_CHOICES = [
        ("draft", "In Draft"),
        ("scheduled", "Scheduled"),
        ("posted", "Posted"),
        ("revision", "Revision Requested"),
        ("rejected", "Rejected"),
        ("review", "In Review"),
        ("all", "All"),
    ]

    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name='%(class)s_posts', null=True, blank=True)
    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name='%(class)s_posts', null=True, blank=True)
    content = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft")
    scheduled_time = models.DateTimeField()
    time_zone = models.CharField(max_length=50, default='UTC')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="%(class)s_created_posts")
    created_at = models.DateTimeField(auto_now_add=True)
    review_comment = models.TextField(blank=True, null=True)

    class Meta:
        abstract = True

    def __str__(self):
        return f"{self.__class__.__name__} scheduled at {self.scheduled_time}"


# -------------------
# Platform-specific models
# -------------------

class TwitterPost(BasePost):
    media_url = models.URLField(blank=True, null=True)
    thread_count = models.PositiveIntegerField(default=1)
    tweet_id = models.CharField(max_length=100, blank=True, null=True)
    # Inline analytics
    impressions = models.PositiveIntegerField(default=0)
    engagements = models.PositiveIntegerField(default=0)
    likes = models.PositiveIntegerField(default=0)
    retweets = models.PositiveIntegerField(default=0)
    replies = models.PositiveIntegerField(default=0)
    link_clicks = models.PositiveIntegerField(default=0)
    media_files = models.ManyToManyField('PlaygroundMedia', blank=True, related_name='twitter_posts')



class InstagramPost(BasePost):
    image_url = models.URLField(blank=True, null=True)
    caption = models.TextField(blank=True, null=True)

    # Inline analytics
    impressions = models.PositiveIntegerField(default=0)
    reach = models.PositiveIntegerField(default=0)
    profile_visits = models.PositiveIntegerField(default=0)
    website_clicks = models.PositiveIntegerField(default=0)
    likes = models.PositiveIntegerField(default=0)
    comments = models.PositiveIntegerField(default=0)
    saves = models.PositiveIntegerField(default=0)


class TikTokPost(BasePost):
    video_url = models.URLField(blank=True, null=True)
    sound_used = models.CharField(max_length=255, blank=True, null=True)

    # Inline analytics
    views = models.PositiveIntegerField(default=0)
    likes = models.PositiveIntegerField(default=0)
    comments = models.PositiveIntegerField(default=0)
    shares = models.PositiveIntegerField(default=0)
    followers_gained = models.PositiveIntegerField(default=0)



#----------POST GENERATION----------

class PostPlaygroundSession(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='post_playground_sessions')
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name='post_playground_sessions', null=True, blank=True)
    topic = models.CharField(max_length=255,blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    scheduled_time = models.DateTimeField(blank=True, null=True)
    posted_time = models.DateTimeField(blank=True, null=True)
    time_zone_offset = models.CharField(max_length=50, default='UTC',blank=True, null=True)
    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name='post_playground_sessions', null=True, blank=True)
    def __str__(self):
        platform = self.account.social_platform if self.account else "Unknown"
        return f"PostPlayGroundSession by {self.user.email} on {platform}"
    
class PostVersion(models.Model):
    playground = models.ForeignKey(PostPlaygroundSession, on_delete=models.CASCADE, related_name='post_versions')
    version_number = models.CharField(max_length=10, default="1.0")
    author = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='post_versions_authored')
    tone = models.CharField(max_length=100, blank=True, null=True)
    mood = models.CharField(max_length=100, blank=True, null=True)
    embedding_vectors = models.JSONField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    content = models.TextField(blank=True, null=True)
    published_twitter_post = models.OneToOneField(
        TwitterPost,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='version',
    )
    response_id_gpt = models.CharField(max_length=255, blank=True, null=True)
    media_files = models.ManyToManyField('PlaygroundMedia', blank=True)
    title = models.CharField(max_length=255, blank=True, null=True)
    

class PlaygroundMedia(models.Model):
    playground = models.ForeignKey(PostPlaygroundSession, on_delete=models.CASCADE, related_name="media_files")
    file = models.FileField(upload_to="playground_media/")
    s3_url = models.URLField(blank=True, null=True)

    MEDIA_TYPES = [
        ("image", "Image"),
        ("video", "Video"),
        ("other", "Other"),
    ]
    media_type = models.CharField(max_length=20, choices=MEDIA_TYPES, default="image")

    caption = models.CharField(max_length=255, blank=True, null=True)
    width = models.IntegerField(blank=True, null=True)
    height = models.IntegerField(blank=True, null=True)
    size_mb = models.FloatField(blank=True, null=True)

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.media_type.capitalize()} in {self.playground}"


class PostPromptHistory(models.Model):
    playground = models.ForeignKey(PostPlaygroundSession, on_delete=models.CASCADE, related_name="prompt_history")
    prompt = models.TextField()
    response = models.TextField(blank=True, null=True)
    model_used = models.CharField(max_length=50)
    temperature = models.FloatField(default=0.7)
    tokens_used = models.IntegerField(default=0)
    cost_usd = models.DecimalField(max_digits=6, decimal_places=4, null=True, blank=True)
    version = models.ForeignKey(PostVersion, on_delete=models.CASCADE, related_name='prompts', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


    def __str__(self):
        return f"Prompt ({self.model_used}) by {self.playground.user}"