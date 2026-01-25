import os
import django
from datetime import datetime
import requests
import certifi

# ----------------------
# Django setup
# ----------------------
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "flagship_social.settings")
django.setup()
from django.db.models import Q
from rest_framework.response import Response
from socialaccounts.models import Account, UserTweetData
from campaigns.models import TwitterPost, PostVersion, PostPlaygroundSession
from django.contrib.auth import get_user_model

# ----------------------
# Log setup
# ----------------------
LOG_DIR = os.path.join(os.getcwd(), "logs")
os.makedirs(LOG_DIR, exist_ok=True)  # create logs folder if not exist
LOG_FILE = os.path.join(LOG_DIR, "twitter_log.txt")

def log(message):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open(LOG_FILE, "a") as f:
        f.write(f"[{timestamp}] {message}\n")
    print(f"[{timestamp}] {message}")  # optional console output

class UpdateSingleTweetMetrics:
    BEARER_TOKEN = ""

  
    
    def update_user_tweets(self):
        User = get_user_model()
        os.environ["SSL_CERT_FILE"] = certifi.where()

        # Get all users with linked Twitter accounts
        accounts = Account.objects.filter(social_platform="twitter").select_related("user")
        if not accounts.exists():
            log("No users with linked Twitter accounts found")
            return

        for account in accounts:
            user = account.user
            user_id = account.social_user_id
            BEARER_TOKEN = account.access_token
            # log(f"BEARER_TOKEN {BEARER_TOKEN}")
            if not user_id:
                log(f"User {user.id} does not have social_user_id")
                continue

            log(f"Processing tweets for user_id {user_id} (User {user.id})")
            # Get total tweets by user id 2
            total_tweets = TwitterPost.objects.filter(
                version__playground__user_id=user.id
            ).count()
            log(f"Total tweets{user_id} User {user.id} tweets {total_tweets}")
            # Get first tweet with missing analytics and a valid tweet_id
            # Get tweets by user id 2 with 0 retweets
            tweet_no_retweet = TwitterPost.objects.filter(
                version__playground__user_id=2,
                retweets=0,
                tweet_id__isnull=False
            ).exclude(tweet_id="").order_by("?").first()


            if tweet_no_retweet:
                print(tweet_no_retweet.tweet_id, tweet_no_retweet.content)
            
        
            log(f"Total tweets{user_id} User {user.id} tweets {tweet_no_retweet.tweet_id}")
            tweet_id = tweet_no_retweet.tweet_id
            if not tweet_id:
                log("Tweet has no tweet_id, skipping")
                continue

            url = f"https://api.twitter.com/2/tweets/{tweet_id}"
            headers = {"Authorization": f"Bearer {BEARER_TOKEN}"}
            params = {"tweet.fields": "public_metrics"}

            try:
                resp = requests.get(url, headers=headers, params=params)
                resp.raise_for_status()
                data = resp.json().get("data", {})

                if not data:
                    log(f"No data returned for tweet {tweet_id}")
                    continue

                metrics = data.get("public_metrics", {})
                log(f"Fetched metrics for tweet {tweet_id}: {metrics}")

                TwitterPost.objects.filter(tweet_id=tweet_id).update(
                    impressions=metrics.get("impression_count", 0),
                    engagements=metrics.get("engagements", 0),
                    likes=metrics.get("like_count", 0),
                    retweets=metrics.get("retweet_count", 0),
                    replies=metrics.get("reply_count", 0),
                    link_clicks=metrics.get("link_clicks", 0)
                )
                log(f"Updated analytics for tweet {tweet_id}")

            except Exception as e:
                log(f"Error fetching metrics for tweet {tweet_id}: {e}")


# ----------------------
# Run the cron job
# ----------------------
if __name__ == "__main__":
    updater = UpdateSingleTweetMetrics()
    updater.update_user_tweets()