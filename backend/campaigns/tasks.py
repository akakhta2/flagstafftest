from datetime import timedelta
from celery import shared_task
from django.utils import timezone
from campaigns.models import TwitterPost
from campaigns.api.v1.utils import publish_twitter_post
import pytz
from django.conf import settings

@shared_task
def publish_scheduled_post(post_id):
    """Runs exactly at scheduled ETA and publishes the post."""
    
    try:
        post = TwitterPost.objects.get(id=post_id)
    except TwitterPost.DoesNotExist:
        return {"success": False, "error": f"Post {post_id} not found"}
    
    if post.campaign:
        if post.campaign.status == "paused":
            return {"success": False, "error": "Campaign is paused"}

    print("celery scheduled task running for post", post.id, post.content)
    # brand_timezone = (
    #     post.campaign.brand.timezone 
    #     if post.campaign and post.campaign.brand 
    #     else "UTC"
    # )
    brand_timezone =None
    if post.campaign and post.campaign.brand and post.campaign.brand.timezone:
        brand_timezone = post.campaign.brand.timezone
    else:
        brand_timezone = post.time_zone
    tz = pytz.timezone(brand_timezone)

    # Convert local scheduled_time -> UTC
    scheduled_local = post.scheduled_time
    if timezone.is_naive(scheduled_local):
        scheduled_local = tz.localize(scheduled_local)
    scheduled_utc = scheduled_local.astimezone(pytz.UTC)

    # Safety: don't publish early
    # allow a slight margin
    if timezone.now() + timedelta(seconds=30) < scheduled_utc:
        return {"success": False, "error": "Too early"}

   

    return publish_twitter_post(post)


# @shared_task
# def fetch_twitter_analytics():
#     from campaigns.models import TwitterPost
#     from django.utils import timezone
#     import requests

#     # find all tweets that are posted & have tweet_id
#     posts = TwitterPost.objects.filter(status="posted").exclude(tweet_id__isnull=True)
#     print("Fetching analytics for", posts.count(), "posts")
#     for post in posts:
#         account = post.account

#         if not account or not account.access_token:
#             continue
        
#         url = f"https://api.twitter.com/2/tweets/{post.tweet_id}"
#         params = {
#             "tweet.fields": "public_metrics"
#         }
#         headers = {
#             "Authorization": f"Bearer {account.access_token}"
#         }

#         response = requests.get(url, headers=headers, params=params)
#         print("Twitter API response code:", response.status_code, response)
#         data = response.json()

#         if response.status_code == 200 and "data" in data:
#             metrics = data["data"].get("public_metrics", {})

#             # update analytics fields on post
#             post.likes = metrics.get("like_count", 0)
#             post.retweets = metrics.get("retweet_count", 0)
#             post.replies = metrics.get("reply_count", 0)
#             post.impressions = metrics.get("impression_count", 0)
#             post.engagements = (
#                 post.likes + 
#                 post.retweets + 
#                 post.replies + 
#                 post.link_clicks
#             )
#             print("updated the post's anayltics", post.id, post.likes, post.retweets)
#             post.save()

#     return {"success": True, "updated_posts": posts.count()}

