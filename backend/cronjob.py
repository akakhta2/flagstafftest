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

# ----------------------
# Twitter Fetch Class
# ----------------------
# class GetTwitterData:



#     def get(self):
#         User = get_user_model()
#         try:
#             user = User.objects.get(id=2)
#         except User.DoesNotExist:
#             log("User with id=2 not found")
#             return Response({"detail": "User not found."}, status=404)

#         os.environ["SSL_CERT_FILE"] = certifi.where()

#         account = Account.objects.filter(user=user, social_platform="twitter").first()
#         if not account or not account.social_user_id:
#             log("Twitter account not linked or missing social_user_id")
#             return Response({"detail": "Twitter account not linked."}, status=400)

#         user_id = account.social_user_id
#         log(f"Fetching tweets for user_id {user_id}")

#         def get_user_tweets(user_id, max_results=6):
#             url = f"https://api.x.com/2/users/{user_id}/tweets"
#             headers = {"Authorization": f"Bearer {self.BEARER_TOKEN}"}
#             params = {
#                 "max_results": max_results,
#                 "tweet.fields": "created_at,public_metrics,text"
#             }
#             resp = requests.get(url, headers=headers, params=params)
#             resp.raise_for_status()
#             return resp.json()

#         try:
#             tweets_result = get_user_tweets(user_id)
#             tweets = tweets_result.get("data", [])
#             if not tweets:
#                 log("No tweets found")
#                 return Response({"detail": "No tweets found."}, status=404)

#             # Sort latest first and take top 2
#             tweets = sorted(tweets, key=lambda x: x["created_at"], reverse=True)[:2]

#             saved_posts = []
#             playground = PostPlaygroundSession.objects.first()  # optional logic

#             for t in tweets:
#                 public = t.get("public_metrics", {})
#                 text = t.get("text")
#                 twitter_created_at = t.get("created_at")
                
#                 # ----------------------
#                 # Convert to aware datetime without make_aware
#                 # ----------------------
#                 created_at = datetime.fromisoformat(twitter_created_at.replace("Z", "+00:00"))

#                 # Update or create TwitterPost
#                 twitter_post, created = TwitterPost.objects.update_or_create(
#                     tweet_id=t.get("id"),
#                     defaults={
#                         "media_url": None,
#                         "thread_count": 1,
#                         "impressions": public.get("impression_count", 0),
#                         "engagements": public.get("engagement_count", 0),
#                         "likes": public.get("like_count", 0),
#                         "retweets": public.get("retweet_count", 0),
#                         "replies": public.get("reply_count", 0),
#                         "link_clicks": public.get("link_clicks", 0),
#                         "scheduled_time": created_at,
#                         "created_at": created_at,
#                     }
#                 )

#                 # Update or create PostVersion
#                 post_version, _ = PostVersion.objects.update_or_create(
#                     published_twitter_post=twitter_post,
#                     defaults={
#                         "playground": playground,
#                         "author": user,
#                         "content": text,
#                         "created_at": created_at,
# #                     }
# #                 )

#                 saved_posts.append({
#                     "tweet_id": twitter_post.tweet_id,
#                     "content": post_version.content,
#                     "updated": not created
#                 })

#                 log(f"Saved/Updated tweet: {twitter_post.tweet_id}, content: {text[:50]}...")

#             log(f"Total tweets saved/updated: {len(saved_posts)}")
#             return Response({"message": "Tweets saved/updated", "posts": saved_posts})

#         except Exception as e:
#             log(f"Error fetching tweets: {e}")
#             return Response({"detail": str(e)}, status=500)

class GetTwitterData:

    def get(self):
        User = get_user_model()
        os.environ["SSL_CERT_FILE"] = certifi.where()

        # Get all users who have a linked Twitter account
        accounts = Account.objects.filter(social_platform="twitter").select_related('user')
        if not accounts.exists():
            log("No users with linked Twitter accounts found")
            return Response({"detail": "No Twitter accounts linked."}, status=404)

        for account in accounts:
            user = account.user
            if not account.social_user_id:
                log(f"User {user.id} does not have social_user_id")
                continue

            user_id = account.social_user_id
            bearer_token = account.access_token # get token from account table
            
            if not bearer_token:
                log(f"No access token for user {user.id}")
                continue
            log(f"Fetching tweets for user_id {user_id} (User {user.id})")

            try:
                tweets_result = self.get_user_tweets(user_id, bearer_token)
                
                tweets = tweets_result.get("data", [])
                log(f"Data {tweets}")
                if not tweets:
                    log(f"No tweets found for user {user.id}")
                    continue

                self.save_tweets(user, tweets)

            except Exception as e:
                log(f"Error fetching tweets for user {user.id}: {e}")

    def get_user_tweets(self, user_id, bearer_token, max_results=6):
        url = f"https://api.x.com/2/users/{user_id}/tweets"
        headers = {"Authorization": f"Bearer {bearer_token}"}
        params = {
            "max_results": max_results,
            "tweet.fields": "created_at,public_metrics,text"
        }
        resp = requests.get(url, headers=headers, params=params)
        
        resp.raise_for_status()
        log(f"Tweets {resp.raise_for_status()}")
        return resp.json()

    def save_tweets(self, user, tweets):
        # playground = PostPlaygroundSession.objects.first()
        tweets = sorted(tweets, key=lambda x: x["created_at"], reverse=True)[:2]

        for t in tweets:
            public = t.get("public_metrics", {})
            text = t.get("text")
            twitter_created_at = t.get("created_at")
            created_at = datetime.fromisoformat(twitter_created_at.replace("Z", "+00:00"))

            twitter_post, created = UserTweetData.objects.update_or_create(
                tweet_id=t.get("id"),
                defaults={
                    "media_url": None,
                    "thread_count": 1,
                    "impressions": public.get("impression_count", 0),
                    "engagements": public.get("engagement_count", 0),
                    "likes": public.get("like_count", 0),
                    "retweets": public.get("retweet_count", 0),
                    "replies": public.get("reply_count", 0),
                    "link_clicks": public.get("link_clicks", 0),
                    "scheduled_time": created_at,
                    "created_at": created_at,
                }
            )

            

            log(f"Saved/Updated tweet {twitter_post.tweet_id} for user {user.id}")

# ----------------------
# Run the cron job
# ----------------------
if __name__ == "__main__":
    gt = GetTwitterData()
    gt.get()
