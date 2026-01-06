


from django.contrib import admin
from .models import Campaign, TwitterPost, InstagramPost, TikTokPost


# ----------------------------
# INLINE POST MODELS
# ----------------------------

class TwitterPostInline(admin.StackedInline):
    model = TwitterPost
    extra = 1
    fields = (
        "account", "content", "status", "scheduled_time", "time_zone",
        "media_url", "thread_count",
        "impressions", "engagements", "likes", "retweets", "replies", "link_clicks"
    )
    readonly_fields = ("created_at",)
    show_change_link = True


class InstagramPostInline(admin.StackedInline):
    model = InstagramPost
    extra = 1
    fields = (
        "account", "content", "caption", "status", "scheduled_time", "time_zone",
        "image_url",
        "impressions", "reach", "profile_visits", "website_clicks",
        "likes", "comments", "saves"
    )
    readonly_fields = ("created_at",)
    show_change_link = True


class TikTokPostInline(admin.StackedInline):
    model = TikTokPost
    extra = 1
    fields = (
        "account", "content", "status", "scheduled_time", "time_zone",
        "video_url", "sound_used",
        "views", "likes", "comments", "shares", "followers_gained"
    )
    readonly_fields = ("created_at",)
    show_change_link = True


# ----------------------------
# CAMPAIGN ADMIN
# ----------------------------

@admin.register(Campaign)
class CampaignAdmin(admin.ModelAdmin):
    list_display = ("name", "brand", "start_date", "end_date", "post_count", "created_by")
    list_filter = ("brand", "start_date", "end_date")
    search_fields = ("name", "goal", "brand__brand_name")
    readonly_fields = ("created_at",)
    inlines = [TwitterPostInline, InstagramPostInline, TikTokPostInline]


# ----------------------------
# PLATFORM POST ADMINS
# ----------------------------

@admin.register(TwitterPost)
class TwitterPostAdmin(admin.ModelAdmin):
    list_display = (
        "campaign", "account", "status", "scheduled_time",
        "likes", "retweets", "replies", "created_by"
    )
    list_filter = ("status", "campaign__brand")
    search_fields = ("content", "campaign__name", "account__social_username")
    readonly_fields = ("created_at",)
    date_hierarchy = "scheduled_time"
    fieldsets = (
        ("Post Details", {
            "fields": ("campaign", "account", "content", "status", "scheduled_time", "time_zone")
        }),
        ("Media", {"fields": ("media_url", "thread_count")}),
        ("Analytics", {"fields": ("impressions", "engagements", "likes", "retweets", "replies", "link_clicks")}),
        ("Metadata", {"fields": ("created_by", "created_at")}),
    )


@admin.register(InstagramPost)
class InstagramPostAdmin(admin.ModelAdmin):
    list_display = (
        "campaign", "account", "status", "scheduled_time",
        "likes", "comments", "saves", "created_by"
    )
    list_filter = ("status", "campaign__brand")
    search_fields = ("content", "caption", "campaign__name", "account__social_username")
    readonly_fields = ("created_at",)
    date_hierarchy = "scheduled_time"
    fieldsets = (
        ("Post Details", {
            "fields": ("campaign", "account", "content", "caption", "status", "scheduled_time", "time_zone")
        }),
        ("Media", {"fields": ("image_url",)}),
        ("Analytics", {
            "fields": ("impressions", "reach", "profile_visits", "website_clicks", "likes", "comments", "saves")
        }),
        ("Metadata", {"fields": ("created_by", "created_at")}),
    )


@admin.register(TikTokPost)
class TikTokPostAdmin(admin.ModelAdmin):
    list_display = (
        "campaign", "account", "status", "scheduled_time",
        "likes", "comments", "shares", "created_by"
    )
    list_filter = ("status", "campaign__brand")
    search_fields = ("content", "campaign__name", "account__social_username")
    readonly_fields = ("created_at",)
    date_hierarchy = "scheduled_time"
    fieldsets = (
        ("Post Details", {
            "fields": ("campaign", "account", "content", "status", "scheduled_time", "time_zone")
        }),
        ("Media", {"fields": ("video_url", "sound_used")}),
        ("Analytics", {
            "fields": ("views", "likes", "comments", "shares", "followers_gained")
        }),
        ("Metadata", {"fields": ("created_by", "created_at")}),
    )
