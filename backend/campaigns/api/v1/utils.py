import boto3, pytz
import mimetypes
from botocore.exceptions import NoCredentialsError, ClientError
from django.conf import settings


def upload_file_to_s3(file_obj, s3_key):
    """
    Upload a file object to S3 using Django settings and return the public URL.

    :param file_obj: file object (InMemoryUploadedFile or TemporaryUploadedFile)
    :param s3_key: path/key in the bucket (e.g., 'playground_media/hello.png')
    :return: public URL of uploaded file
    """
    content_type, _ = mimetypes.guess_type(s3_key)
    if content_type is None:
        content_type = "application/octet-stream"

    s3 = boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=getattr(settings, "AWS_S3_REGION_NAME", "us-east-2")
    )

    try:
        s3.upload_fileobj(
            Fileobj=file_obj,
            Bucket=settings.AWS_STORAGE_BUCKET_NAME,
            Key=s3_key,
            ExtraArgs={"ContentType": content_type}
        )

        url = f"https://{settings.AWS_S3_CUSTOM_DOMAIN}/{s3_key}"
        return url

    except NoCredentialsError:
        raise Exception("⚠️ Invalid AWS credentials")
    except ClientError as e:
        raise Exception(f"⚠️ Failed to upload to S3: {e}")

import re
import requests
from requests_oauthlib import OAuth1Session
from django.conf import settings
from django.utils import timezone
from campaigns.models import TwitterPost
import logging
logger = logging.getLogger(__name__)

def publish_twitter_post(twitter_post, user=None):
    """
    Publishes a TwitterPost instance using its linked account.
    Updates DB with tweet_id, status, and published_at.
    
    Args:
        twitter_post (TwitterPost): The post object to publish
        user (User, optional): The user performing the publish
    Returns:
        dict: {"success": True, "tweet_id": ...} or {"success": False, "error": ...}
    """
    logger.info(f"Publishing Twitter post ID: {twitter_post.id}")
    if twitter_post.campaign:
        if twitter_post.campaign.status == "paused":
            return {"success": False, "error": "Campaign is paused"}
    
    account = twitter_post.account
    if not account or not account.access_token:
        return {"success": False, "error": "Invalid Twitter account or missing tokens."}

    # Clean tweet text
    tweet_text = re.sub(r'---|##Title:.*|##Post:', '', twitter_post.content).strip()

    # Setup OAuth1Session
    oauth = OAuth1Session(
        client_key=settings.TWITTER_CONSUMER_KEY,
        client_secret=settings.TWITTER_CONSUMER_SECRET,
        resource_owner_key=account.access_token,
        resource_owner_secret=account.access_token_secret,
    )

    # Upload media if any
    media_ids = []
    for media in twitter_post.media_files.all():
        file_url = media.s3_url
        resp = requests.get(file_url)
        if resp.status_code != 200:
            continue
        file_content = resp.content

        media_category = "tweet_image"
        if media.media_type == "video":
            media_category = "tweet_video"
        elif media.media_type == "gif":
            media_category = "tweet_gif"

        upload_url = "https://upload.twitter.com/1.1/media/upload.json"
        files = {"media": (file_url.split("/")[-1], file_content)}
        params = {"media_category": media_category}
        resp = oauth.post(upload_url, files=files, params=params)
        try:
            data = resp.json()
        except Exception:
            data = {"raw": resp.text}

        if resp.status_code == 200 and "media_id_string" in data:
            media_ids.append(data["media_id_string"])

    # Create tweet payload
    tweet_payload = {"text": tweet_text}
    if media_ids:
        logger.info(f"Attaching media IDs to tweet: {media_ids}")
        tweet_payload["media"] = {"media_ids": media_ids}

    # Post tweet
    create_tweet_url = "https://api.twitter.com/2/tweets"
    response = oauth.post(create_tweet_url, json=tweet_payload)
    logger.info(f"Twitter API response code: {response.status_code}, response: {response.text}")
    try:
        result = response.json()
    except Exception:
        return {"success": False, "error": "Invalid response from Twitter API."}

    if response.status_code not in [200, 201]:
        error_detail = result.get("detail") or result.get("errors", [{}])[0].get("message", "Failed to publish tweet")
        return {"success": False, "error": error_detail}

    # Save in DB
    tweet_id = result.get("data", {}).get("id")
    twitter_post.status = "posted"
    twitter_post.tweet_id = tweet_id
    # campaign = twitter_post.campaign
    if twitter_post.campaign is not None:
        print("helloo",twitter_post.campaign.status)
        if twitter_post.campaign.status == "scheduled":
            twitter_post.campaign.status = "progress"
            twitter_post.campaign.save()
        total_posts = TwitterPost.objects.filter(campaign=twitter_post.campaign).count()
        posted_posts = TwitterPost.objects.filter(campaign=twitter_post.campaign, status="posted").count()
        if total_posts == posted_posts:
            twitter_post.campaign.status = "published"
            twitter_post.campaign.save()

    if user:
        twitter_post.published_by = user
    twitter_post.published_at = timezone.now()
    twitter_post.save()
    logger.info(f"Tweet published successfully with ID: {tweet_id}")

    return {"success": True, "tweet_id": tweet_id}



def get_brand_datetime(dt, brand_timezone="UTC"):
    """
    Converts a datetime to the brand's timezone and also returns UTC.

    Args:
        dt (datetime): The datetime object (naive or aware)
        brand_timezone (str): The timezone string, e.g., "Asia/Karachi"

    Returns:
        tuple: (brand_local_time, utc_time)
            - brand_local_time: timezone-aware datetime in brand's timezone
            - utc_time: timezone-aware datetime in UTC
    """
    tz = pytz.timezone(brand_timezone)

    # If naive, localize to brand timezone
    if timezone.is_naive(dt):
        brand_local_time = tz.localize(dt)
    else:
        # Convert to brand timezone
        brand_local_time = dt.astimezone(tz)

    # Convert to UTC
    utc_time = brand_local_time.astimezone(pytz.UTC)

    return brand_local_time, utc_time