



# views.py
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from campaigns.models import TwitterPost, InstagramPost, TikTokPost, PlaygroundMedia, PostPlaygroundSession,PostPromptHistory, PostVersion
from .serializers import TwitterPostSerializer, InstagramPostSerializer, TikTokPostSerializer, PostPlaygroundSessionSerializer, PlaygroundMediaSerializer, PostVersionSerializer, PostPromptHistorySerializer, PostPlaygroundSessionSerializer1
from socialaccounts.models import Account
import requests
from django.utils import timezone
import certifi
import requests
from ...services.llm_services import llm_service
from permissions.decorators import has_permission
from tenants.models import BrandTenant
from django.conf import settings
from requests_oauthlib import OAuth1Session
import os
import re
from .utils import upload_file_to_s3
from django.db.models import Q
from campaigns.tasks import publish_scheduled_post
import logging

logger = logging.getLogger(__name__)

class GetAllTwitterPostsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        account_id = request.query_params.get("selectedAccount")
        post_status = request.query_params.get("status")

        # ✅ Ensure user has a brand
        if not request.user.brand:
            return Response(
                {"error": "User is not associated with any brand."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # ✅ Base queryset: posts for accounts whose managed_by belongs to same brand
        posts = TwitterPost.objects.filter(
            account__managed_by__brand=request.user.brand, 
        )
        if account_id:
            posts = posts.filter(account_id=account_id)
        if request.user.role.name !="brand_admin":
            posts = posts.filter(created_by=request.user)


        # ✅ Filter by status if provided (and not "all")
        if post_status and post_status.lower() != "all":
            posts = posts.filter(status__iexact=post_status.lower())
        
        posts = posts.order_by('-created_at')
        
        serializer = TwitterPostSerializer(posts, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class GetAllInstagramPostsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        account_id = request.query_params.get("selectedAccount")
        post_status = request.query_params.get("status")

        if not account_id:
            return Response({"error": "selectedAccount parameter is required."},
                            status=status.HTTP_400_BAD_REQUEST)

        posts = InstagramPost.objects.filter(account_id=account_id)

        if post_status and post_status.lower() != "all":
            posts = posts.filter(status=post_status.lower())

        serializer = InstagramPostSerializer(posts, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class GetAllTikTokPostsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        account_id = request.query_params.get("selectedAccount")
        post_status = request.query_params.get("status")

        if not account_id:
            return Response({"error": "selectedAccount parameter is required."},
                            status=status.HTTP_400_BAD_REQUEST)

        posts = TikTokPost.objects.filter(account_id=account_id)

        if post_status and post_status.lower() != "all":
            posts = posts.filter(status=post_status.lower())

        serializer = TikTokPostSerializer(posts, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class GetTwitterPostAnalytics(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        tweet_id =  request.query_params.get("tweet_id")
        account_id = request.query_params.get("account_id")

        if not tweet_id or not account_id:
            return Response(
                    {"error": "tweet_id and account_id are required parameters."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            account = Account.objects.get(id=account_id, user =request.user, social_platform="twitter")
        except Account.DoesNotExist:
            return Response({"error": "Twitter account not found."}, status=status.HTTP_404_NOT_FOUND)

        url = f"https://api.twitter.com/2/tweets/{tweet_id}"
        params  ={
            "tweet.fields":"public_metrics,created_at",
            "expansions":"author_id",
        }

        print("my access token ",account.access_token)

        headers={
            "Authorization":f"Bearer {account.access_token}"
        }


        

        response = requests.get(url, headers=headers, params= params)
        
        data = response.json()
        print("my access token ",data)

        if response.status_code != 200 or "data" not in data:
            return Response({
                "error": "Failed to fetch tweet analytics",
                "details": data
            }, status=response.status_code)
        
        tweet_data = data["data"]
      

        metrics = tweet_data.get("public_metrics", {})

        analytic={
             "tweet_id": tweet_data["id"],
            "likes": metrics.get("like_count", 0),
            "retweets": metrics.get("retweet_count", 0),
            "replies": metrics.get("reply_count", 0),
            "quotes": metrics.get("quote_count", 0),
            "impressions": metrics.get("impression_count", 0),
            "created_at": tweet_data.get("created_at")
        } 

        return Response(
            analytic, status=status.HTTP_200_OK
        )
    



class StartEmptyPlaygroundSessionAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """
        Start a new empty playground session as soon as user opens the page.
        Creates:
        - An empty PostPlaygroundSession
        - An initial (version 1) PostVersion
        """
        playground = PostPlaygroundSession.objects.create(
            user=request.user,
            topic="",
            description="",
            scheduled_time=timezone.now(),
        )

        PostVersion.objects.create(
            playground=playground,
            version_number=1,
            author=request.user,
            tone="neutral",
            mood="draft",
        )

        return Response(
            {
                "message": "New playground session started.",
                "session_id": playground.id,
            },
            status=status.HTTP_201_CREATED,
        )

class UpdatePostPlagroundSessionAPI(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, id):

        """
        Update a playground session
        """
        user = request.user
        try:
            playground = PostPlaygroundSession.objects.get(id=id, user=request.user)
            logger.info(f"User {user.email} is updating playground session {id}")
        except PostPlaygroundSession.DoesNotExist:
            logger.info(f"Playground session with id {id} not found for user {user.email}")
            return Response(
                {"details": "Playground session not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        

        account_id = request.data.get("account_id")
        if account_id:
            try:
                account = Account.objects.get(id=account_id, tenant = user.tenant, social_platform="twitter")
                playground.account = account
            except Account.DoesNotExist:
                logger.info(f"Account with id {account_id} not found for user {user.email}")
                return Response(
                    {"details": "Account not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )
            
        delete_media_ids = request.data.get("delete_media_ids")
        if delete_media_ids:
            if isinstance(delete_media_ids, str):
                delete_media_ids = [delete_media_ids]  # handle single string
            deleted_count, _ = PlaygroundMedia.objects.filter(
            playground=playground,
            name__in=delete_media_ids  # safer than regex on s3_url
        ).delete()
            logger.info(f"User {user.email} deleted media file(s) from playground session {id}")
            print(f"Deleted {deleted_count} media file(s).")
        media_files = []
        if not delete_media_ids:
            media_files = request.FILES.getlist("media_files")
     
        playground.save()
        uploaded_files = []
        
        for file in media_files:
            s3_key = f"playground_media/{file.name}"
            url = upload_file_to_s3(file, s3_key)
            file_name = os.path.basename(url)
            media_obj = PlaygroundMedia.objects.create(
                playground=playground,
                s3_url=url ,
                name=file_name,
            )
            playground.no_of_attachments = PlaygroundMedia.objects.filter(
            playground=playground
        ).count()
            playground.save()
            logger.info(f"User {user.email} uploaded media file {file_name} to playground session {id}")
            uploaded_files.append({
            "id": media_obj.id,
            "url" : url,
            "name": file_name,
        })

    
        return Response(
            {
                "message": "Playground session updated successfully.",
                "session_id": playground.id,
                "account_id": playground.account.id if playground.account else None,
                "added_media": uploaded_files,
            },
            status=status.HTTP_200_OK,
        )
    

class AddPromptToPlayground(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, id):
        """
        Add a prompt from the user (like "make it more engaging").
        Creates:
        - A PostPromptHistory record
        - A new PostVersion (mock AI for now)
        """

        try:
            playground = PostPlaygroundSession.objects.get(id=id, user=request.user)
        except:
            logger.error(f"Playground session with id {id} not found for user {request.user.email}")
            return Response(
                {"details": "Playground session not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        
        prompt_text = request.data.get("prompt")
        if not prompt_text:
            return Response(
                {"details": "Prompt text is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        print("user prompt",prompt_text)
        
          # ✅ Get most recent version for this playground
        last_version = playground.post_versions.order_by("-created_at").first()
 
        previous_response_id = ""
        previous_post = ""
        # ✅ If previous version exists, use its response_id_gpt and content
        if last_version:
            previous_response_id = last_version.response_id_gpt or ""
            previous_post = last_version.content or ""
            print("Previous response id:", previous_response_id)
            print("Previous post:", previous_post[:100], "...")
        
        print("dncjdsnvokcdsnmc")
        from asgiref.sync import async_to_sync
        from ...services.llm_service2 import post_gen
        #real_ai_response, pre_id= async_to_sync(llm_service.generate_response)(prompt_text,previous_response_id,previous_post)
        real_ai_response, pre_id= async_to_sync(post_gen.generate_response)(prompt_text,previous_response_id,previous_post)
        print("user response", real_ai_response,pre_id)
        title_match = re.search(r'##Title:\s*(.*)', real_ai_response)
        title = title_match.group(1).strip() if title_match else ""
        real_ai_response= re.sub(r'---|##Title:.*|##Post:', '', real_ai_response).strip()
        logger.info(f"User {request.user.email} added prompt to playground session {id} and received AI response.")
        # print("user response", real_ai_response)
        # print("user respone",real_ai_response)
        # fake_ai_response = f"[Mock AI Response] Enhanced version for: '{prompt_text}'"
        model_used = "mock-gpt"
        temperature = 0.7
        tokens_used = 60
        test_verison = playground.post_versions.count()
        last_version = playground.post_versions.order_by("-created_at").first()
        if last_version:
            parts = last_version.version_number.split(".")
            major = int(parts[0])
            minor = int(parts[1]) if len(parts) > 1 else 0
            next_version = f"{major}.{minor + 1}"
        else:
            next_version = "1.1"

        post_version =PostVersion.objects.create(
            playground=playground,
            version_number=next_version,
            author=request.user,
            tone="creative",
            mood="friendly",
            content = real_ai_response,
            response_id_gpt = pre_id,
            title = title,
        )
        post_version.media_files.set(playground.media_files.all())
        post_version.media_files.set(
            PlaygroundMedia.objects.filter(playground=playground)
        )
        logger.info(f"New PostVersion {post_version.id} created for playground session {id} with version number {next_version}")
        prompt = PostPromptHistory.objects.create(
            playground=playground,
            prompt=prompt_text,
            response=real_ai_response,
            model_used=model_used,
            temperature=temperature,
            tokens_used=tokens_used,
            version = post_version,
        )

        logger.info(f"PostPromptHistory {prompt.id} created for playground session {id}")
       

        return Response(
            {
                "mock_response": real_ai_response,
                "version_number": next_version,
                "version_id": post_version.id,
                "prompt_id": prompt.id,
            },
            status=status.HTTP_201_CREATED,
        ) 

    
class UpdateAIVersion(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, session_id, version_id):
        """
        Allows user to update the AI-generated post version.
        """
        try:
            playground = PostPlaygroundSession.objects.get(id=session_id, user=request.user)
        except PostPlaygroundSession.DoesNotExist:
            logger.info(f"Playground session with id {session_id} not found for user {request.user.email}")
            return Response(
                {"detail": "Playground session not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            version = PostVersion.objects.get(id=version_id, playground=playground)
        except PostVersion.DoesNotExist:
            logger.info(f"Post version with id {version_id} not found in playground session {session_id} for user {request.user.email}")
            return Response(
                {"detail": "Post version not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        updated_text = request.data.get("content")

        version.content = updated_text
        version.save()
        # Update all prompts associated with this version
        prompts = PostPromptHistory.objects.filter(version=version)
        for prompt in prompts:
            prompt.response = updated_text
            prompt.save()
        logger.info(f"User {request.user.email} updated content of PostVersion {version_id} in playground session {session_id}")
        return Response(
            {
                "message": "Version updated successfully.",
                "version_id": version.id,
                "updated_content": version.content
            },
            status=status.HTTP_200_OK
        )

class SaveDraft(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, session_id, version_id):
        """
        Save the current version as a draft.
        """
        account_id = request.data.get("account_id")
        try:
            playground = PostPlaygroundSession.objects.get(id=session_id, user=request.user)
        except PostPlaygroundSession.DoesNotExist:
            return Response(
                {"detail": "Playground session not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            version = PostVersion.objects.get(id=version_id, playground=playground)
        except PostVersion.DoesNotExist:
            return Response(
                {"detail": "Post version not found."},
                status=status.HTTP_404_NOT_FOUND
            )
        
        try:
            account = Account.objects.get(id=account_id, tenant = request.user.tenant, social_platform="twitter")
        except Account.DoesNotExist:
            return Response({"detail": "Twitter account not found."}, status=404)
        
        twitter_post = TwitterPost.objects.create(
            account_id=account.id,
            content=version.content,
            status="draft",
            scheduled_time=timezone.now(),
            created_by=request.user,
        )

        version.published_twitter_post = twitter_post
        version.save() 


        return Response(
            {
                "message": "Version saved as draft.",
                "version_id": version.id,
            },
            status=status.HTTP_200_OK
        )


class GetVersionHistory(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, session_id):
        try:
            playground = PostPlaygroundSession.objects.get(id=session_id, user = request.user)
        except:
            return Response({"detail": "Playground session not found."}, status=404)
        # Exclude the first (empty) version
        versions = (
            playground.post_versions
            .exclude(content__isnull=True)
            .exclude(content__exact="")  # also skip empty strings
            .order_by("-created_at")
        )
        serializer = PostVersionSerializer(versions, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class GetPlaygroundDetailsAPI(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        """
        Retrieve one playground session including:
        - media files
        - post versions
        - prompt history
        """
        try:
            playground = PostPlaygroundSession.objects.get(id=id, user=request.user)
        except PostPlaygroundSession.DoesNotExist:
            return Response({"details": "Playground session not found."}, status=404)

        serializer = PostPlaygroundSessionSerializer(playground)
        return Response(serializer.data, status=status.HTTP_200_OK)

class GetPlaygroundMediaAPI(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, session_id):
        try:
            playground = PostPlaygroundSession.objects.get(id=session_id, user=request.user)
        except PostPlaygroundSession.DoesNotExist:
            return Response({"details": "Session not found."}, status=404)

        media = playground.media_files.all().order_by("-uploaded_at")
        serializer = PlaygroundMediaSerializer(media, many=True)
        return Response(serializer.data, status=200)

class GetPlaygroundPromptsAPI(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            playground = PostPlaygroundSession.objects.get(id=id, user=request.user)
        except PostPlaygroundSession.DoesNotExist:
            return Response({"details": "Session not found."}, status=404)

        prompts = playground.prompt_history.all().order_by("-created_at")
        serializer = PostPromptHistorySerializer(prompts, many=True)
        return Response(serializer.data, status=200)

from django.utils.dateparse import parse_datetime
import pytz
def convert_raw_to_utc(raw_time, brand_timezone):
    dt = parse_datetime(raw_time)
    if dt is None:
        raise ValueError("Invalid datetime format")

    # localize as BRAND TIME, not UTC
    if timezone.is_naive(dt):
        dt = pytz.timezone(brand_timezone).localize(dt)

    # convert to UTC
    return dt.astimezone(pytz.UTC) 
class PublishVersionToTwitter(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, version_id):
        import time, random, hmac, hashlib, base64, urllib.parse, os, requests
        user = request.user
        try:
            version = PostVersion.objects.get(id=version_id, playground__user=request.user)
        except PostVersion.DoesNotExist:
            logger.info("Version %s not found for user %s", version_id, request.user.id)
            return Response({"detail": "Version not found."}, status=404)

        account_id = request.data.get("account_id")
        if not account_id:
            return Response({"detail": "account_id is required."}, status=400)

        try:
            account = Account.objects.get(id=account_id, tenant = request.user.tenant, social_platform="twitter")
        except Account.DoesNotExist:
            return Response({"detail": "Twitter account not found."}, status=404)

        tweet_text = request.data.get("tweet_text")
        if not tweet_text:
            version_prompt = version.prompts.order_by("-created_at").first()
            if version_prompt and version_prompt.response:
                tweet_text =version.content
            else:
                tweet_text = "Default tweet content"

        schedule_time = request.data.get("scheduled_time")
        dt = parse_datetime(schedule_time)
        if dt is None:
            return  Response({"detail": "Invalid datetime format."}, status=400)
        scheduled_time_utc = convert_raw_to_utc(schedule_time, user.brand.timezone if user.brand else "UTC")

        user_role = request.user.role.name if request.user.role else "team_member"
        if user_role == "team_member":
            media_files = version.media_files.all()
            print(media_files)
            twitter_post = TwitterPost.objects.create(
                account_id=account.id,
                content=tweet_text,
                status="review",
                scheduled_time=schedule_time if schedule_time else timezone.now(),
                created_by=request.user,
                celery_scheduled_time = scheduled_time_utc,
            )
            twitter_post.media_files.set(media_files)
            version.published_twitter_post = twitter_post
            version.save()
            logger.info("Team member submitted post for review: version_id=%s, account_id=%s", version_id, account_id)
            return Response(
                {
                    "message": "Post submitted for review.",
                    "version_id": version.id,
                    "version_number": version.version_number,
                    "status": "in review",
                },

                status=201,
            )
        
        twitter_post = version.published_twitter_post
        if not twitter_post:
            # Create one if it doesn't exist
            twitter_post = TwitterPost.objects.create(
                account_id=account.id,
                content=tweet_text,
                status="posted",
                scheduled_time=timezone.now(),
                created_by=request.user,
                time_zone=user.brand.timezone if user.brand else "UTC",
            )
            twitter_post.media_files.set(version.media_files.all())
            version.published_twitter_post = twitter_post
            version.save()

        

        if schedule_time:
            twitter_post.scheduled_time = scheduled_time_utc
            twitter_post.celery_scheduled_time = scheduled_time_utc
            twitter_post.status = "scheduled"
            twitter_post.save()
            publish_scheduled_post.apply_async(args=[twitter_post.id], eta=twitter_post.scheduled_time)
            return Response({
            "message": "Post Scheduled!",
            "tweet_id": version.id,
            "version_id": version.id,
            "version_number": version.version_number
        }, status=201)

        # --- MANUAL SIGNATURE AUTH (identical to Bash script) ---
        def generate_oauth_header(url, method, consumer_key, consumer_secret, access_token, access_secret):
            timestamp = str(int(time.time()))
            nonce = str(random.getrandbits(64))
            params = {
                "media_category": "tweet_image",
                "oauth_consumer_key": consumer_key,
                "oauth_nonce": nonce,
                "oauth_signature_method": "HMAC-SHA1",
                "oauth_timestamp": timestamp,
                "oauth_token": access_token,
                "oauth_version": "1.0"
            }

            # Sort and encode params
            sorted_params = "&".join(
                f"{urllib.parse.quote(k, safe='')}={urllib.parse.quote(v, safe='')}" for k, v in sorted(params.items())
            )

            base_string = "&".join(
                urllib.parse.quote(s, safe='') for s in [method.upper(), url, sorted_params]
            )

            signing_key = f"{urllib.parse.quote(consumer_secret, safe='')}&{urllib.parse.quote(access_secret, safe='')}"
            signature = base64.b64encode(
                hmac.new(signing_key.encode(), base_string.encode(), hashlib.sha1).digest()
            ).decode()

            params["oauth_signature"] = signature
            auth_header = "OAuth " + ", ".join([f'{k}="{urllib.parse.quote(v)}"' for k, v in params.items()])
            return auth_header

        oauth = OAuth1Session(
            client_key=settings.TWITTER_CONSUMER_KEY,
            client_secret=settings.TWITTER_CONSUMER_SECRET,
            resource_owner_key=account.access_token,
            resource_owner_secret=account.access_token_secret,
        )
        media_ids=[]
        for media in twitter_post.media_files.all():
            file_url = media.s3_url
            resp= requests.get(file_url)

            if resp.status_code!=200:
                logger.error("Failed to download media from S3: %s", file_url)
                print(f"⚠️ Failed to download media from S3: {file_url}")
                continue
            file_content  =resp.content
            # Determine media category for Twitter
            media_type = media.media_type or "image"
            if media_type == "video":
                media_category = "tweet_video"
            elif media_type == "gif":
                media_category = "tweet_gif"
            else:
                media_category = "tweet_image"
            logger.info("Uploading media %s as %s", file_url, media_category)
            print(f"📤 Uploading {file_url} as {media_category}...")
            # Upload to Twitter
            upload_url = "https://upload.twitter.com/1.1/media/upload.json"
            files = {"media": (file_url.split("/")[-1], file_content)}
            params = {"media_category": media_category} 
            
            resp = oauth.post(upload_url, files=files, params=params)
            try:
                data = resp.json()
            except Exception:
                data = {"raw": resp.text}
            print("📦 Upload response:", data)
            if resp.status_code == 200 and "media_id_string" in data:
                media_ids.append(data["media_id_string"])
                logger.info("Media uploaded successfully: %s", data["media_id_string"])
                print(f"✅ Uploaded: {data['media_id_string']}")
            else:
                logger.info("Media upload failed: %s → %s", resp.status_code, data)
                print(f"⚠️ Upload failed: {resp.status_code} → {data}")




      

        # v2 payload structure (different from v1.1)
        tweet_text = re.sub(r'---|##Title:.*|##Post:', '', tweet_text).strip()
        tweet_payload = {"text": tweet_text}  # "text" instead of "status"

        if media_ids:
            tweet_payload["media"] = {"media_ids": media_ids}  # nested structure

        logger.info("Creating tweet with payload: %s", tweet_payload)
        print("📝 Creating tweet:", tweet_payload)

        # v2 endpoint (this is the key change)
        create_tweet_url = "https://api.twitter.com/2/tweets"

        # Use json= instead of data= for v2
        response = oauth.post(create_tweet_url, json=tweet_payload)

        try:
            result = response.json()
        except Exception:
            logger.info("Invalid response from Twitter API: %s", response.text)
            return Response({"detail": "Invalid response from Twitter."}, status=response.status_code)

        if response.status_code not in [200, 201]:
            # v2 error structure is different
            error_detail = result.get("detail") or result.get("errors", [{}])[0].get("message", "Failed to publish tweet")
            logger.info("Failed to post tweet: %s", error_detail)
            return Response({"detail": error_detail}, status=response.status_code)

        # --- Save in DB ---
        tweet_id = result.get("data", {}).get("id")
        twitter_post.status = "posted"
        twitter_post.tweet_id = tweet_id
        twitter_post.published_by = request.user
        twitter_post.published_at = timezone.now()
        twitter_post.save()
        version.published_twitter_post = twitter_post
        version.save()
        return Response({
            "message": "Version published successfully!",
            "tweet_id": twitter_post.tweet_id,
            "version_id": version.id,
            "version_number": version.version_number
        }, status=201)



class ApproveTwitterPost(APIView):
    permission_classes = [IsAuthenticated]

    @has_permission("approvals", "full_access")
    def post(self, request, post_id):
        from requests_oauthlib import OAuth1Session
        import os, re
        from django.utils import timezone

        user = request.user
        action = request.data.get("action")
        comment = request.data.get("comment", "")

        # Fetch the post in review
        try:
            twitter_post = TwitterPost.objects.get(id=post_id, status="review")
        except TwitterPost.DoesNotExist:
            return Response({"detail": "Twitter post not found or not in review."}, status=404)

        # Validate Twitter account
        account = twitter_post.account
        if not account or not account.access_token:
            return Response(
                {"detail": "Associated Twitter account is invalid or missing."},
                status=400
            )

        # Handle REJECT
        if action == "reject":
            twitter_post.status = "rejected"
            twitter_post.review_comment = "Rejected by admin."
            twitter_post.save()
            return Response({
                "message": "Post rejected successfully.",
                "post_id": twitter_post.id,
                "status": twitter_post.status,
                "comment": twitter_post.review_comment,
            }, status=200)

        # Handle REVISION
        if action == "revision":
            if not comment:
                return Response({"detail": "Comment is required for revision requests."}, status=400)
            twitter_post.status = "revision"
            twitter_post.review_comment = comment
            twitter_post.reviewer=user
            twitter_post.save()
            return Response({
                "message": "Revision requested successfully.",
                "post_id": twitter_post.id,
                "status": twitter_post.status,
                "comment": twitter_post.review_comment,
            }, status=200)

        # --- PUBLISH TWEET ---
        publish_scheduled_post.apply_async(args=[twitter_post.id],eta=twitter_post.scheduled_time)
        return Response({
            "message": "Post approved successfully!",
            "tweet_id": twitter_post.id,
            "post_id": twitter_post.id,
            "status": twitter_post.status,
        }, status=201)
        # Clean tweet text
        tweet_text = re.sub(r'---|##Title:.*|##Post:', '', twitter_post.content).strip()

        # Setup OAuth1Session
        oauth = OAuth1Session(
            client_key=settings.TWITTER_CONSUMER_KEY,
            client_secret=settings.TWITTER_CONSUMER_SECRET,
            resource_owner_key=account.access_token,
            resource_owner_secret=account.access_token_secret,
        )

        # Upload media and collect media_ids
        media_ids = []
        for media in twitter_post.media_files.all():
            file_url = media.s3_url
            # Download the file content
            resp = requests.get(file_url)
            if resp.status_code != 200:
                print(f"⚠️ Failed to download {file_url}")
                continue
            file_content = resp.content

            media_type = media.media_type or "image"
            if media_type == "video":
                media_category = "tweet_video"
            elif media_type == "gif":
                media_category = "tweet_gif"
            else:
                media_category = "tweet_image"
 
            print(f"📤 Uploading {file_url} as {media_category}...")
            upload_url = "https://upload.twitter.com/1.1/media/upload.json"

            files = {"media": (media.s3_url.split("/")[-1], file_content)}
            params = {"media_category": media_category}
            resp = oauth.post(upload_url, files=files, params=params)
            try:
                data = resp.json()
            except Exception:
                data = {"raw": resp.text}

            print("📦 Upload response:", data)

            if resp.status_code == 200 and "media_id_string" in data:
                media_ids.append(data["media_id_string"])
                print(f"✅ Uploaded: {data['media_id_string']}")
            else:
                print(f"⚠️ Upload failed: {resp.status_code} → {data}")

        # Create tweet payload
        tweet_payload = {"text": tweet_text}
        if media_ids:
            tweet_payload["media"] = {"media_ids": media_ids}

        print("📝 Creating tweet:", tweet_payload)

        create_tweet_url = "https://api.twitter.com/2/tweets"
        response = oauth.post(create_tweet_url, json=tweet_payload)

        try:
            result = response.json()
        except Exception:
            return Response({"detail": "Invalid response from Twitter."}, status=response.status_code)

        if response.status_code not in [200, 201]:
            error_detail = result.get("detail") or result.get("errors", [{}])[0].get("message", "Failed to publish tweet")
            return Response({"detail": error_detail}, status=response.status_code)

        # Save in DB
        tweet_id = result.get("data", {}).get("id")
        twitter_post.status = "posted"
        twitter_post.tweet_id = tweet_id
        twitter_post.published_by = user
        twitter_post.published_at = timezone.now()
        twitter_post.save()

        return Response({
            "message": "Post published successfully!",
            "tweet_id": twitter_post.tweet_id,
            "post_id": twitter_post.id,
            "status": twitter_post.status,
        }, status=201)



 
class GetSuggestions(APIView):
    permission_classes = [IsAuthenticated]
 
    def get(self, request):
        user = request.user
 
        if not user.brand:
            return Response(
                {"detail": "User is not associated with any brand."},
                status=status.HTTP_400_BAD_REQUEST
            )
 
        try:
            # Get the brand tenant linked to the user's brand
            brand_tenant = BrandTenant.objects.get(tenant=user.brand.tenant)
        except BrandTenant.DoesNotExist:
            return Response(
                {"detail": "Brand tenant not found for this user."},
                status=status.HTTP_404_NOT_FOUND
            )
 
        # Prepare response data
        data = {
            "brand_name": brand_tenant.brand_name,
            "industry": brand_tenant.industry,
            "goals": brand_tenant.goals or [],
        }
 
        return Response(data, status=status.HTTP_200_OK)

# class GetSuggestions(APIView):
#     permission_classes = [IsAuthenticated]

#     def get(self, request):
#         user = request.user

#         if not user.brand:
#             return Response(
#                 {"detail": "User is not associated with any brand."},
#                 status=status.HTTP_400_BAD_REQUEST
#             )

#         try:
#             # Get the brand tenant linked to the user's brand
#             brand_tenant = BrandTenant.objects.get(tenant=user.brand.tenant)
#         except BrandTenant.DoesNotExist:
#             return Response(
#                 {"detail": "Brand tenant not found for this user."},
#                 status=status.HTTP_404_NOT_FOUND
#             )

#         # Prepare response data
#         brand_info = {
#             "brand_name": brand_tenant.brand_name,
#             "industry": brand_tenant.industry,
#             "goals": brand_tenant.goals or [],
#         }
        

#         recent_posts = PostVersion.objects.filter(
#         author_id=user.id,
#         published_twitter_post__isnull=False
#     ).select_related('published_twitter_post').order_by('-created_at')[:2]  # top 2

#         tweets_data = []

#         for post in recent_posts:
#             twitter_post = post.published_twitter_post
#             tweets_data.append({
#                 "created_at": post.created_at.isoformat(),  # ISO format like "2025-11-12T11:58:41.000Z"
#                 "tweet_text": post.content,
#                 "like_count": twitter_post.likes,
#                 "retweet_count": twitter_post.retweets,
#                 "quote_count": twitter_post.quote_count if hasattr(twitter_post, "quote_count") else 0
#             })

#         print(tweets_data)


#         from asgiref.sync import async_to_sync
#         from ...services.llm_service2 import post_suggestions
#         suggestions_ai_response = async_to_sync(post_suggestions.generate_suggestions)(brand_info,tweets_data)
        
#         return Response(suggestions_ai_response, status=status.HTTP_200_OK)
class GetSuggestions(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if not user.brand:
            return Response(
                {"detail": "User is not associated with any brand."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            brand_tenant = BrandTenant.objects.get(tenant=user.brand.tenant)
        except BrandTenant.DoesNotExist:
            return Response(
                {"detail": "Brand tenant not found for this user."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Prepare brand info for AI
        brand_info = {
            "brand_name": brand_tenant.brand_name,
            "industry": brand_tenant.industry,
            "goals": brand_tenant.goals or [],
        }

        # Get recent posts
        recent_posts = PostVersion.objects.filter(
            author_id=user.id,
            published_twitter_post__isnull=False
        ).select_related('published_twitter_post').order_by('-created_at')[:2]

        tweets_data = []
        for post in recent_posts:
            twitter_post = post.published_twitter_post
            tweets_data.append({
                "created_at": post.created_at.isoformat(),
                "tweet_text": post.content,
                "like_count": twitter_post.likes,
                "retweet_count": twitter_post.retweets,
                "quote_count": getattr(twitter_post, "quote_count", 0)
            })

        from asgiref.sync import async_to_sync
        from ...services.llm_service2 import post_suggestions

        # Call AI
        suggestions_ai_response = async_to_sync(
            post_suggestions.generate_suggestions
        )(brand_info, tweets_data)

        # ---- Process AI response ----
        formatted_suggestions = ""
        if suggestions_ai_response:
            raw_text = suggestions_ai_response[0]  # first element is the AI text

            # Split posts on ##Topic-\d+ if AI used it, else fallback to newlines
            chunks = re.split(r'##Topic-\d+|\n', raw_text)
            posts = []

            for i, chunk in enumerate(chunks):
                chunk = chunk.strip()
                if chunk:
                    chunk = re.sub(r'\s+', ' ', chunk)  # normalize whitespace
                    posts.append(f"- Post {i + 1}: {chunk}")

            formatted_suggestions = "  \n".join(posts)  # Markdown line breaks
        else:
            # fallback hardcoded example like you wanted
            formatted_suggestions = (
                "- Post 1: Discover style that fits your life at Test brand. "
                "Shop smart, live better. #RetailTherapy #ShopSmart  \n"
                "- Post 2: New arrivals that make you stand out. Explore Test brand today "
                "and elevate your look. #FashionFinds #TestBrand  \n"
                "- Post 3: Shop the best deals in retail now at Test brand. "
                "Save big, shop easy! #SaleAlert #RetailDeals"
            )

        return Response(formatted_suggestions,content_type="text/plain", status=200)


# class GetSuggestions(APIView):
#     permission_classes = [IsAuthenticated]

#     def get(self, request):
#         user = request.user

#         if not user.brand:
#             return Response(
#                 {"detail": "User is not associated with any brand."},
#                 status=status.HTTP_400_BAD_REQUEST
#             )

#         try:
#             # Get the brand tenant linked to the user's brand
#             brand_tenant = BrandTenant.objects.get(tenant=user.brand.tenant)
#         except BrandTenant.DoesNotExist:
#             return Response(
#                 {"detail": "Brand tenant not found for this user."},
#                 status=status.HTTP_404_NOT_FOUND
#             )

#         # Prepare response data
#         data = {
#             "brand_name": brand_tenant.brand_name,
#             "industry": brand_tenant.industry,
#             "goals": brand_tenant.goals or [],
#         }
#         print("Sugesstions", data)
#         from asgiref.sync import async_to_sync
#         suggestions_ai_response = async_to_sync(llm_service.generate_suggestions)(data)

#         return Response(suggestions_ai_response, status=status.HTTP_200_OK)

class RevisePost(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, post_id):
        user = request.user
        try:
            twitter_post = TwitterPost.objects.get(id=post_id)
        except TwitterPost.DoesNotExist:
            return Response({"detail": "Twitter post not found."}, status=404)
        
        #edit the content of the post
        new_content = request.data.get("content")

        if new_content == twitter_post.content:
            return Response({"detail": "New content must be different from the current content."}, status=400)
        
        twitter_post.content = new_content
        twitter_post.status = "review"
        twitter_post.save()
        return Response(
            {
                "message": "Post revised and submitted for review.",
                "post_id": twitter_post.id,
                "status": twitter_post.status,
            }
        )
        

class GetFullPlaygroundDetailsAPI(APIView):
    permission_classes = []

    def get(self, request, session_id, tweet_id):
        try:
            playground = PostPlaygroundSession.objects.get(id=session_id)
        except PostPlaygroundSession.DoesNotExist:
            return Response({"detail": "Playground session not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = PostPlaygroundSessionSerializer1(playground, context={"tweet_id":tweet_id})
          # Add the tweet_id to the response
        response_data = serializer.data
        response_data["tweet_id"] = tweet_id
        return Response(response_data, status=status.HTTP_200_OK)


