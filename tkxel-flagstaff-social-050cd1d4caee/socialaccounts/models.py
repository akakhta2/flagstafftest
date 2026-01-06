from django.db import models
from users.models import User
from django.contrib.auth import get_user_model

User = get_user_model()

class SocialPlatform(models.TextChoices):
    TWITTER = 'twitter', 'X (Twitter)'
    INSTAGRAM = 'instagram', 'Instagram'
    FACEBOOK = 'facebook', 'Facebook'
    TIKTOK = 'tiktok', 'TikTok'

class Account (models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='accounts')
    social_platform = models.CharField(max_length=20, choices=SocialPlatform.choices)
    social_username = models.CharField(max_length=100)
    account_holder_name =  models.CharField(max_length=200, blank=True, null=True)  # Display name
    social_user_id = models.CharField(max_length=100, blank=True, null=True)  # Twitter ID, etc
    access_token = models.TextField(blank=True, null=True)
    refresh_token = models.TextField(blank=True, null=True)
    expires_at = models.DateTimeField(blank=True, null=True)  # token expiry
    account_image = models.URLField(max_length=500, blank=True, null=True)  # Profile image URL
    profile_image_url = models.URLField(blank=True, null=True)
    access_token_secret = models.TextField(blank=True, null=True)  # For OAuth1.0a (Twitter)
    managed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='managed_accounts')
    users = models.ManyToManyField(
        User,
        related_name="accessible_accounts",
        blank=True,
    )
    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        related_name='social_accounts',
        null=True,
        blank=True,
    )
    
    
    class Meta:
        unique_together = ('user', 'social_platform', 'social_username')
    
    def __str__(self):
        return f"{self.user.email} - {self.social_platform} ({self.social_username})"