



# views.py
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from campaigns.models import TwitterPost, InstagramPost, TikTokPost, PlaygroundMedia, PostPlaygroundSession,PostPromptHistory, PostVersion
from .serializers import TwitterPostSerializer, InstagramPostSerializer, TikTokPostSerializer, PostPlaygroundSessionSerializer, PlaygroundMediaSerializer, PostVersionSerializer, PostPromptHistorySerializer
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

# class GetAllTwitterPostsView(APIView):
#     permission_classes = [IsAuthenticated]

#     def get(self, request, *args, **kwargs):
#         account_id = request.query_params.get("selectedAccount")
#         post_status = request.query_params.get("status")

#         if not account_id:
#             return Response(
#                 {"error": "selectedAccount parameter is required."},
#                 status=status.HTTP_400_BAD_REQUEST
#             )
        
#         # # ✅ Filter posts by accounts that belong to the same brand
#         # posts = TwitterPost.objects.filter(
#         #     account__user__brand=request.user.brand
#         # )

#         posts = TwitterPost.objects.filter(account_id=account_id)

#         if post_status and post_status.lower() != "all":
#             posts = posts.filter(status__iexact=post_status.lower())

#         serializer = TwitterPostSerializer(posts, many=True)
#         return Response(serializer.data, status=status.HTTP_200_OK)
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

        # ✅ Filter by specific account if provided
        # if account_id:
        #     posts = posts.filter(account_id=account_id)

        # ✅ Filter by status if provided (and not "all")
        if post_status and post_status.lower() != "all":
            posts = posts.filter(status__iexact=post_status.lower())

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

        headers={
            "Authorization":f"Bearer {account.access_token}"
        }

        response = requests.get(url, headers=headers, params= params)
        data = response.json()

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
    

# class TwitterPost(APIView):
#     permission_classes= [IsAuthenticated]

#     def post(seld,request):
#         user = request.user
#         text = request.data.get("text")

#         try:
#             account = Account.objects.get(user=user, social_platform="twitter")
#         except:
#             return Response(
#                 {"details": "No connected Twitter account found."},
#                 status=status.HTTP_404_NOT_FOUND
#             )
        
#         access_token = account.access_token
#         if not access_token:
#             return Response({"error": "Access token not found"}, status=status.HTTP_400_BAD_REQUEST)
        
#         url = "https://api.twitter.com/2/tweets"

#         headers = {
#             "Authorization": f"Bearer {access_token}",
#             "Content-Type": "application/json"
#         }

#         data = {
#             "text": text
#         }

#         response = requests.post(url, json=data, headers=headers)
#         result = response.json()

#         if response.status_code not in [200,201]:
#             return Response(
#                 {"error": "Failed to post tweet", "details": result},
#                 status=status.HTTP_400_BAD_REQUEST
#             )
        
#         return Response(
#                      {"message": "Tweet posted successfully!", "tweet": result},
#             status=status.HTTP_201_CREATED
#         )


# class CreatePost(APIView):
    
#     @has_permission("posts", "post")
#     @check_subscription_plan("posts_per_month")
#     def post(self, request):
#         return Response(
#             {"Post created"}, 
#             status=status.HTTP_201_CREATED
#         )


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
        except PostPlaygroundSession.DoesNotExist:
            return Response(
                {"details": "Playground session not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        
        playground.topic = request.data.get("topic", playground.topic)
        account_id = request.data.get("account_id")
        if account_id:
            try:
                # account = Account.objects.filter(
                #     Q(user=request.user) |
                #     Q(managed_by=request.user) |
                #     Q(users=request.user),
                #     social_platform="twitter"
                # ).get(id=account_id)
                account = Account.objects.get(id=account_id, tenant = user.tenant, social_platform="twitter")
                playground.account = account
            except Account.DoesNotExist:
                return Response(
                    {"details": "Account not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )
            
        playground.save()

        media_files = request.FILES.getlist("media_files")
        uploaded_files = []
        for file in media_files:
            s3_key = f"playground_media/{file.name}"
            url = upload_file_to_s3(file, s3_key)
            media_obj = PlaygroundMedia.objects.create(
                playground=playground,
                # file=file,
                s3_url=url 
            )
            uploaded_files.append({
            "id": media_obj.id,
            # "url": media_obj.file.url  # S3 URL
            "url" : url,
        })

        return Response(
            {
                "message": "Playground session updated successfully.",
                "session_id": playground.id,
                "account_id": playground.account.id if playground.account else None,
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
        
        from asgiref.sync import async_to_sync
        real_ai_response, pre_id= async_to_sync(llm_service.generate_response)(prompt_text,previous_response_id,previous_post)
        print("user response", real_ai_response,pre_id)
        title_match = re.search(r'##Title:\s*(.*)', real_ai_response)
        title = title_match.group(1).strip() if title_match else ""
        real_ai_response= re.sub(r'---|##Title:.*|##Post:', '', real_ai_response).strip()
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
        ##newww
        post_version.media_files.set(
            PlaygroundMedia.objects.filter(playground=playground)
        )
        prompt = PostPromptHistory.objects.create(
            playground=playground,
            prompt=prompt_text,
            response=real_ai_response,
            model_used=model_used,
            temperature=temperature,
            tokens_used=tokens_used,
            version = post_version,
        )

       
       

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

        updated_text = request.data.get("content")
        if not updated_text:
            return Response(
                {"detail": "Content field is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        version.content = updated_text
        version.save()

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
            # account = Account.objects.filter(
            #     Q(user=request.user) |
            #     Q(managed_by=request.user) |
            #     Q(users=request.user),
            #     social_platform="twitter"
            # ).get(id=account_id)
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





# class TestAPI(APIView):
#     authentication_classes = []  # no auth
#     permission_classes = []      # no permission

#     def post(self, request):
#         param = request.data.get("param")
#         if not param:
#             return Response({"error": "Missing 'param' field"}, status=status.HTTP_400_BAD_REQUEST)
#         return Response({"message": f"You sent: {param}"}, status=status.HTTP_200_OK)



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


# class PublishVersionToTwitter(APIView):
#     permission_classes = [IsAuthenticated]

#     def post(self, request, version_id):

#         try: 
#             version = PostVersion.objects.get(id=version_id, playground__user=request.user)
#         except PostVersion.DoesNotExist:
#             return Response({"detail": "Version not found."}, status=404)
#         session = version.playground
#         media = session.media_files.first()
#         media_files = version.playground.media_files.all()
#         account_id = request.data.get("account_id")
#         if not account_id:
#             return Response({"detail": "account_id is required."}, status=400)
        
#         try:
#             account = Account.objects.get(id=account_id, user=request.user, social_platform="twitter")
#         except Account.DoesNotExist:
#             return Response({"detail": "Twitter account not found."}, status=404)
        
#         tweet_text = request.data.get("tweet_text")
#         # if not tweet_text:
#         #     last_prompt = version.playground.prompt_history.order_by("-created_at").first()
#         #     tweet_text = last_prompt.response if last_prompt else "Default tweet content"
#         if not tweet_text:
#             # ✅ Get the latest prompt tied to THIS version only
#             version_prompt = version.prompts.order_by("-created_at").first()
#             if version_prompt and version_prompt.response:
#                 tweet_text = version_prompt.response
#                 tweet_text = version.content
#             else:
#                 tweet_text = "Default tweet content"

#         user_role = request.user.role.name if request.user.role else "team_member"
#         if user_role == "team_member":
#             twitter_post = TwitterPost.objects.create(
#                 account_id=account.id,
#                 content=tweet_text,
#                 status="review",
#                 scheduled_time=timezone.now(),
#                 created_by=request.user,
#             )
#             # Link to version
#             version.published_twitter_post = twitter_post
#             version.save() 

#             return Response(
#                 {
#                     "message": "Post submitted for review.",
#                     "version_id": version.id,
#                     "version_number": version.version_number,
#                     "status": "in review",
#                 },
#                 status=201,
#             )

     
#          # --- Twitter API call ---
#         # url = "https://api.twitter.com/2/tweets"
#         # headers = {
#         #     "Authorization": f"Bearer {account.access_token}",
#         #     "Content-Type": "application/json",
#         # }
#         # data = {"text": tweet_text}

#         # response = requests.post(url, json=data, headers=headers)
#         # print("TWITTER RESPONSE STATUS:", response.status_code)
#         # print("TWITTER RESPONSE BODY:", response.text)
#         # result = response.json()
#         # url = "https://api.twitter.com/2/tweets"
#         # headers = {
#         #     "Authorization": f"Bearer {account.access_token}",
#         #     "Content-Type": "application/json",
#         # }
#         # data = {"text": tweet_text}
#         # try:
#         #     # ✅ Use certifi for reliable SSL verification
#         #     response = requests.post(url, json=data, headers=headers,  verify=certifi.where())
#         #     # print("TWITTER RESPONSE STATUS:", response.status_code)
#         #     # print("TWITTER RESPONSE BODY:", response.text)
#         # except requests.exceptions.SSLError as e:
#         #     return Response({
#         #         "detail": f"SSL error: {str(e)}"
#         #     }, status=500)
#         # except requests.exceptions.RequestException as e:
#         #     return Response({
#         #         "detail": f"Network error: {str(e)}"
#         #     }, status=500)

#         # # --- Parse result ---
#         # try:
#         #     result = response.json()
#         # except Exception:
#         #     return Response({
#         #         "detail": "Invalid response from Twitter."
#         #     }, status=response.status_code)


#         # if response.status_code not in [200, 201]:
#         #     return Response({
#         #         "detail": result.get("error", {}).get("message", "Failed to publish tweet")
#         #     }, status=response.status_code)
#         # --- OAuth1 Session setup ---
#         oauth = OAuth1Session(
#             client_key=settings.TWITTER_CONSUMER_KEY,
#             client_secret=settings.TWITTER_CONSUMER_SECRET,
#             resource_owner_key=account.access_token,
#             resource_owner_secret=account.access_token_secret,
#              signature_type='auth_header',
#             signature_method="HMAC-SHA1",
#         )
#         print("DEBUG → Access Token:", account.access_token)
#         print("DEBUG → Access Secret:", account.access_token_secret)


#         # --- Upload media (if any) ---
#         media_ids = []

#         for media in version.playground.media_files.all():
#             try:
#                 # Get the absolute path of the media file
#                 file_path = media.file.path

#                 # Check if file exists
#                 if not os.path.exists(file_path):
#                     print(f"⚠️ File not found: {file_path}")
#                     continue

#                 print(f"📤 Uploading {file_path} ...")

#                 with open(file_path, "rb") as f:
#                     files = {"media": f}
#                     upload_url = "https://upload.twitter.com/1.1/media/upload.json"
#                     upload_resp = oauth.post(upload_url, files=files, verify=False)

#                 # Parse response
#                 try:
#                     upload_data = upload_resp.json()
#                 except Exception:
#                     print("⚠️ Invalid JSON response from Twitter upload")
#                     continue

#                 if upload_resp.status_code == 200 and "media_id_string" in upload_data:
#                     media_ids.append(upload_data["media_id_string"])
#                     print(f"✅ Uploaded successfully: {upload_data['media_id_string']}")
#                 else:
#                     print(f"⚠️ Upload failed: {upload_resp.status_code} → {upload_data}")

#             except Exception as e:
#                 print(f"⚠️ Error uploading {media.file.name}: {e}")

#         # --- Create the tweet ---
#         tweet_data = {"status": tweet_text}
#         if media_ids:
#             tweet_data["media_ids"] = ",".join(media_ids)

#         create_tweet_url = "https://api.twitter.com/1.1/statuses/update.json"
#         print("DEBUG → tweet_data:", tweet_data)
#         print("DEBUG → media_ids:", media_ids)
       

#         response = oauth.post(create_tweet_url, data=tweet_data, verify=False)

#         try:
#             result = response.json()
#         except Exception:
#             return Response({"detail": "Invalid response from Twitter."}, status=response.status_code)

#         if response.status_code not in [200, 201]:
#             return Response({
#                 "detail": result.get("errors", [{}])[0].get("message", "Failed to publish tweet")
#             }, status=response.status_code)


#         # # --- Save in your DB ---
#         twitter_post = TwitterPost.objects.create(
#             account_id=account.id,
#             content=tweet_text,
#             tweet_id=result["data"]["id"],
#             status="posted",
#             scheduled_time=timezone.now(),
#             created_by=request.user,
#         )

#          # link the version
#         version.published_twitter_post = twitter_post
#         version.save()

#         return Response({
#             "message": "Version published successfully!",
#             "tweet_id": twitter_post.tweet_id,
#             "version_id": version.id,
#             "version_number": version.version_number
#         }, status=201)
    
class PublishVersionToTwitter(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, version_id):
        import time, random, hmac, hashlib, base64, urllib.parse, os, requests

        try:
            version = PostVersion.objects.get(id=version_id, playground__user=request.user)
        except PostVersion.DoesNotExist:
            return Response({"detail": "Version not found."}, status=404)

        account_id = request.data.get("account_id")
        if not account_id:
            return Response({"detail": "account_id is required."}, status=400)

        try:
            # account = Account.objects.filter(
            #     Q(user=request.user) |
            #     Q(managed_by=request.user) |
            #     Q(users=request.user),
            #     social_platform="twitter"
            # ).get(id=account_id)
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

        user_role = request.user.role.name if request.user.role else "team_member"
        if user_role == "team_member":
            media_files = version.media_files.all()
            print(media_files)
            twitter_post = TwitterPost.objects.create(
                account_id=account.id,
                content=tweet_text,
                status="review",
                scheduled_time=timezone.now(),
                created_by=request.user,
            )
            twitter_post.media_files.set(media_files)
            version.published_twitter_post = twitter_post
            version.save()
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
            )
            twitter_post.media_files.set(version.media_files.all())
            version.published_twitter_post = twitter_post
            version.save()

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

        # --- UPLOAD MEDIA FILES (same behavior as Bash script) ---
        # media_ids = []
        # # for media in version.playground.media_files.all():
        # for media in version.media_files.all():
        #     # file_path = media.file.path
        #     with media.file.open('rb') as f:
        #         file_content = f.read()
        #     # if not os.path.exists(file_path):
        #     #     print(f"⚠️ File not found: {file_path}")
        #     #     continue

        #     # print(f"📤 Uploading {file_path} ...")
        #     print(f"📤 Uploading {media.file.name} ...")
        #     upload_url = "https://upload.twitter.com/1.1/media/upload.json?media_category=tweet_image"
        #     headers = {
        #         "Authorization": generate_oauth_header(
        #             "https://upload.twitter.com/1.1/media/upload.json",
        #             "POST",
        #             settings.TWITTER_CONSUMER_KEY,
        #             settings.TWITTER_CONSUMER_SECRET,
        #             account.access_token,
        #             account.access_token_secret,
        #         )
        #     }

        #     # with open(file_path, "rb") as f:
        #     #     files = {"media": f}
        #     #     resp = requests.post(upload_url, headers=headers, files=files)
        #     files = {"media": (media.file.name, file_content)}
        #     resp = requests.post(upload_url, headers=headers, files=files)
        #     try:
        #         data = resp.json()
        #     except Exception:
        #         data = {"raw": resp.text}

        #     print("📦 Upload response:", data)

        #     if resp.status_code == 200 and "media_id_string" in data:
        #         media_ids.append(data["media_id_string"])
        #         print(f"✅ Uploaded: {data['media_id_string']}")
        #     else:
        #         print(f"⚠️ Upload failed: {resp.status_code} → {data}")
        ##new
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
                print(f"✅ Uploaded: {data['media_id_string']}")
            else:
                print(f"⚠️ Upload failed: {resp.status_code} → {data}")




        # --- CREATE TWEET (OAuth1Session still fine) ---
        # from requests_oauthlib import OAuth1Session
        # oauth = OAuth1Session(
        #     client_key=settings.TWITTER_CONSUMER_KEY,
        #     client_secret=settings.TWITTER_CONSUMER_SECRET,
        #     resource_owner_key=account.access_token,
        #     resource_owner_secret=account.access_token_secret,
        #     signature_type='auth_header',
        #     signature_method="HMAC-SHA1",
        # )
        #testing claude
        # v2 payload structure (different from v1.1)
        tweet_text = re.sub(r'---|##Title:.*|##Post:', '', tweet_text).strip()
        tweet_payload = {"text": tweet_text}  # "text" instead of "status"

        if media_ids:
            tweet_payload["media"] = {"media_ids": media_ids}  # nested structure
        
        print("📝 Creating tweet:", tweet_payload)

        # v2 endpoint (this is the key change)
        create_tweet_url = "https://api.twitter.com/2/tweets"

        # Use json= instead of data= for v2
        response = oauth.post(create_tweet_url, json=tweet_payload)

        try:
            result = response.json()
        except Exception:
            return Response({"detail": "Invalid response from Twitter."}, status=response.status_code)

        if response.status_code not in [200, 201]:
            # v2 error structure is different
            error_detail = result.get("detail") or result.get("errors", [{}])[0].get("message", "Failed to publish tweet")
            return Response({"detail": error_detail}, status=response.status_code)
        ###

        # tweet_data = {"status": tweet_text}

        # if media_ids:
        #     tweet_data["media_ids"] = ",".join(media_ids)
        # tweet_data = {"status": "Testing tweet from API"}

        # print("📝 Creating tweet:", tweet_data)
        # create_tweet_url = "https://api.twitter.com/1.1/statuses/update.json"
        # response = oauth.post(create_tweet_url, data=tweet_data, verify=False)
        
        # try:
        #     result = response.json()
        # except Exception:
        #     return Response({"detail": "Invalid response from Twitter."}, status=response.status_code)

        # if response.status_code not in [200, 201]:
        #     return Response({
        #         "detail": result.get("errors", [{}])[0].get("message", "Failed to publish tweet")
        #     }, status=response.status_code)

        # --- Save in DB ---
        tweet_id = result.get("data", {}).get("id")
        # twitter_post = TwitterPost.objects.create(
        #     account_id=account.id,
        #     content=tweet_text,
        #     tweet_id=tweet_id,
        #     status="posted",
        #     scheduled_time=timezone.now(),
        #     created_by=request.user,
        # )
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


    # def upload_media_to_twitter(self, access_token, media_file_path):
    #         # Step 1: INIT media upload
    #         media_upload_url = "https://upload.twitter.com/2/media/upload"
    #         headers = {
    #             "Authorization": f"Bearer {access_token}",
    #             "Content-Type": "application/json",
    #         }

    #         # Open the media file you want to upload
    #         with open(media_file_path, "rb") as media_file:
    #             media_data = media_file.read()
    #             params = {
    #                 "command": "INIT",
    #                 "total_bytes": len(media_data),
    #                 "media_type": "image/jpeg"  # Adjust media type based on the file (image/jpeg, video/mp4, etc.)
    #             }

    #             files = {'media': media_file}
    #             response = requests.post(media_upload_url, params=params, files=files, headers=headers)
    #             upload_result = response.json()

    #             if response.status_code != 200:
    #                 raise Exception(f"Error initializing media upload: {upload_result}")
    #             media_id = upload_result.get("media_id_string")

    #         # Step 2: FINALIZE the upload
    #         params = {
    #             "command": "FINALIZE",
    #             "media_id": media_id
    #         }
    #         response = requests.post(media_upload_url, params=params, headers=headers)
    #         finalize_result = response.json()

    #         if response.status_code != 200:
    #             raise Exception(f"Error finalizing media upload: {finalize_result}")

    #         return media_id

# class ApproveTwitterPost(APIView):
#     permission_classes = [IsAuthenticated]

#     @has_permission("approvals", "full_access")
#     def post(self, request, post_id):
#         user = request.user
#         action = request.data.get("action")
#         comment = request.data.get("comment", "")

#         try:
#             twitter_post = TwitterPost.objects.get(id=post_id, status="review")
#         except TwitterPost.DoesNotExist:
#             return Response({"detail": "Twitter post not found or not in review."}, status=404)

#          # --- 4️⃣ Validate Twitter account ---
#         account = twitter_post.account
#         if not account or not account.access_token:
#             return Response(
#                 {"detail": "Associated Twitter account is invalid or missing."},
#                 status=400
#             )
        
#         # --- 3️⃣ Handle REJECT ---
#         if action == "reject":
#             twitter_post.status = "rejected"
#             twitter_post.review_comment = "Rejected by admin."
#             twitter_post.save()
#             return Response(
#                 {
#                     "message": "Post rejected successfully.",
#                     "post_id": twitter_post.id,
#                     "status": twitter_post.status,
#                     "comment": twitter_post.review_comment,
#                 },
#                 status=200,
#             )
        
#         if action=="revision":
#               twitter_post.status = "revision"
#               if not comment:
#                 return Response(
#                     {"detail": "Comment is required for revision requests."},
#                     status=400
#                 )
#               twitter_post.review_comment = comment
#               twitter_post.save()
#               return Response(
#                 {
#                     "message": "Revision requested successfully.",
#                     "post_id": twitter_post.id,
#                     "status": twitter_post.status,
#                     "comment": twitter_post.review_comment,
#                 },
#                 status=200,
#             )
        
       
        
#                 # --- 5️⃣ Publish tweet via Twitter API ---
#         url = "https://api.twitter.com/2/tweets"
#         headers = {
#             "Authorization": f"Bearer {account.access_token}",
#             "Content-Type": "application/json",
#         }
#         data = {"text": twitter_post.content}

#         try:
#             response = requests.post(url, json=data, headers=headers, verify=certifi.where())
#             result = response.json()
#         except requests.exceptions.RequestException as e:
#             return Response({"detail": f"Network error: {str(e)}"}, status=500)

#         # --- 6️⃣ Handle API response ---
#         if response.status_code not in [200, 201]:
#             error_message = result.get("error", {}).get("message", "Failed to publish tweet.")
#             return Response({"detail": error_message}, status=response.status_code)

#          # --- 7️⃣ Update post record ---
#         twitter_post.status = "posted"
#         twitter_post.tweet_id = result["data"]["id"]
#         twitter_post.published_by = user
#         twitter_post.published_at = timezone.now()
#         twitter_post.save()

#         return Response(
#             {
#                 "message": "Post published successfully!",
#                 "tweet_id": twitter_post.tweet_id,
#                 "post_id": twitter_post.id,
#                 "status": twitter_post.status,
#             },
#             status=201,
#         )
    
# class ApproveTwitterPost(APIView):
#     permission_classes = [IsAuthenticated]

#     @has_permission("approvals", "full_access")
#     def post(self, request, post_id):
#         import time, random, hmac, hashlib, base64, urllib.parse, requests
#         user = request.user
#         action = request.data.get("action")
#         comment = request.data.get("comment", "")

#         try:
#             twitter_post = TwitterPost.objects.get(id=post_id, status="review")
#         except TwitterPost.DoesNotExist:
#             return Response({"detail": "Twitter post not found or not in review."}, status=404)
 
#         # --- Validate Twitter account ---
#         account = twitter_post.account
#         if not account or not account.access_token:
#             return Response(
#                 {"detail": "Associated Twitter account is invalid or missing."},
#                 status=400
#             )

#         # --- Handle REJECT ---
#         if action == "reject":
#             twitter_post.status = "rejected"
#             twitter_post.review_comment = "Rejected by admin."
#             twitter_post.save()
#             return Response(
#                 {
#                     "message": "Post rejected successfully.",
#                     "post_id": twitter_post.id,
#                     "status": twitter_post.status,
#                     "comment": twitter_post.review_comment,
#                 },
#                 status=200,
#             )

#         # --- Handle REVISION ---
#         if action == "revision":
#             twitter_post.status = "revision"
#             if not comment:
#                 return Response(
#                     {"detail": "Comment is required for revision requests."},
#                     status=400
#                 )
#             twitter_post.review_comment = comment
#             twitter_post.save()
#             return Response(
#                 {
#                     "message": "Revision requested successfully.",
#                     "post_id": twitter_post.id,
#                     "status": twitter_post.status,
#                     "comment": twitter_post.review_comment,
#                 },
#                 status=200,
#             )

#         # --- Publish tweet via Twitter API ---
#         # OAuth Header Generation (same as in PublishVersionToTwitter)
#         def generate_oauth_header(url, method, consumer_key, consumer_secret, access_token, access_secret):
#             timestamp = str(int(time.time()))
#             nonce = str(random.getrandbits(64))
#             params = {
#                 "media_category": "tweet_image",
#                 "oauth_consumer_key": consumer_key,
#                 "oauth_nonce": nonce,
#                 "oauth_signature_method": "HMAC-SHA1",
#                 "oauth_timestamp": timestamp,
#                 "oauth_token": access_token,
#                 "oauth_version": "1.0"
#             }

#             # Sort and encode params
#             sorted_params = "&".join(
#                 f"{urllib.parse.quote(k, safe='')}={urllib.parse.quote(v, safe='')}" for k, v in sorted(params.items())
#             )

#             base_string = "&".join(
#                 urllib.parse.quote(s, safe='') for s in [method.upper(), url, sorted_params]
#             )

#             signing_key = f"{urllib.parse.quote(consumer_secret, safe='')}&{urllib.parse.quote(access_secret, safe='')}"
#             signature = base64.b64encode(
#                 hmac.new(signing_key.encode(), base_string.encode(), hashlib.sha1).digest()
#             ).decode()

#             params["oauth_signature"] = signature
#             auth_header = "OAuth " + ", ".join([f'{k}="{urllib.parse.quote(v)}"' for k, v in params.items()])
#             return auth_header

#         # Clean the tweet text to remove unnecessary title and post markers (if any)
#         tweet_text = re.sub(r'---|##Title:.*|##Post:', '', twitter_post.content).strip()

#         # Media handling (use media_url from the TwitterPost model)
#         media_ids = []
#         # Get all attached media from this Twitter post
#         attached_media = twitter_post.media_files.all()

#         if not attached_media.exists():
#             print(f"ℹ️ No media files attached to post {twitter_post.id}")
#         else:
#             print(f"🖼 Found {attached_media.count()} media files for post {twitter_post.id}")
        
#         for media in attached_media:
#             try:
#                 file_path = media.file.path
#                 media_type = media.media_type or "image"
#                 if not file_path:
#                     print(f"⚠️ File not found: {file_path}")
#                 else:
#                     print(f"📤 Uploading {file_path} ...")
#                  # Determine Twitter's media_category dynamically
#                 if media_type == "video":
#                     media_category = "tweet_video"
#                 elif media_type == "gif":
#                     media_category = "tweet_gif"
#                 else:
#                     media_category = "tweet_image"

#                     upload_url = "https://upload.twitter.com/1.1/media/upload.json?media_category={media_category}"
#                     headers = {
#                         "Authorization": generate_oauth_header(
#                             "https://upload.twitter.com/1.1/media/upload.json",
#                             "POST",
#                             settings.TWITTER_CONSUMER_KEY,
#                             settings.TWITTER_CONSUMER_SECRET,
#                             account.access_token,
#                             account.access_token_secret,
#                         )
#                     }

#                 with open(file_path, "rb") as f:
#                     files = {"media": f}
#                     resp = requests.post(upload_url, headers=headers, files=files)

#                 try:
#                     data = resp.json()
#                 except Exception:
#                     data = {"raw": resp.text}

#                 print("📦 Upload response:", data)

#                 if resp.status_code == 200 and "media_id_string" in data:
#                     media_ids.append(data["media_id_string"])
#                     print(f"✅ Uploaded: {data['media_id_string']}")
#                 else:
#                     print(f"⚠️ Upload failed: {resp.status_code} → {data}")
#             except Exception as e:
#                 print(f"⚠️ Error uploading media: {e}")
            

#         # --- Create tweet (same logic used in PublishVersionToTwitter) ---
#         tweet_payload = {"text": tweet_text}

#         if media_ids:
#             tweet_payload["media"] = {"media_ids": media_ids}

#         print("📝 Creating tweet:", tweet_payload)

#         # v2 endpoint (key change from v1.1)
#         create_tweet_url = "https://api.twitter.com/2/tweets"

#         oauth = OAuth1Session(
#             client_key=settings.TWITTER_CONSUMER_KEY,
#             client_secret=settings.TWITTER_CONSUMER_SECRET,
#             resource_owner_key=account.access_token,
#             resource_owner_secret=account.access_token_secret,
#             signature_type='auth_header',
#             signature_method="HMAC-SHA1",
#         )

#         response = oauth.post(create_tweet_url, json=tweet_payload)

#         try:
#             result = response.json()
#         except Exception:
#             return Response({"detail": "Invalid response from Twitter."}, status=response.status_code)

#         if response.status_code not in [200, 201]:
#             # v2 error structure
#             error_detail = result.get("detail") or result.get("errors", [{}])[0].get("message", "Failed to publish tweet")
#             return Response({"detail": error_detail}, status=response.status_code)

#         # --- Save in DB ---
#         tweet_id = result.get("data", {}).get("id")
#         twitter_post.status = "posted"
#         twitter_post.tweet_id = tweet_id
#         twitter_post.published_by = user
#         twitter_post.published_at = timezone.now()
#         twitter_post.save()

#         return Response(
#             {
#                 "message": "Post published successfully!",
#                 "tweet_id": twitter_post.tweet_id,
#                 "post_id": twitter_post.id,
#                 "status": twitter_post.status,
#             },
#             status=201,
#         )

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
            twitter_post.save()
            return Response({
                "message": "Revision requested successfully.",
                "post_id": twitter_post.id,
                "status": twitter_post.status,
                "comment": twitter_post.review_comment,
            }, status=200)

        # --- PUBLISH TWEET ---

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
            # file_path = media.file.path
            #neww
            file_url = media.s3_url
            # Download the file content
            resp = requests.get(file_url)
            if resp.status_code != 200:
                print(f"⚠️ Failed to download {file_url}")
                continue
            file_content = resp.content
            ##
            # if not os.path.exists(file_path):
            #     print(f"⚠️ File not found: {file_path}")
            #     continue

            media_type = media.media_type or "image"
            if media_type == "video":
                media_category = "tweet_video"
            elif media_type == "gif":
                media_category = "tweet_gif"
            else:
                media_category = "tweet_image"
 
            # print(f"📤 Uploading {file_path} as {media_category}...")

            print(f"📤 Uploading {file_url} as {media_category}...")
            upload_url = "https://upload.twitter.com/1.1/media/upload.json"
            # with open(file_path, "rb") as f:
            #     files = {"media": f}
            #     params = {"media_category": media_category}
            #     resp = oauth.post(upload_url, files=files, params=params)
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
        print("Sugesstions", data)
        from asgiref.sync import async_to_sync
        suggestions_ai_response = async_to_sync(llm_service.generate_suggestions)(data)

        return Response(suggestions_ai_response, status=status.HTTP_200_OK)

class RevisePost(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, post_id):
        
        try:
            twitter_post = TwitterPost.objects.get(id=post_id)
        except TwitterPost.DoesNotExist:
            return Response({"detail": "Twitter post not found."}, status=404)
        
        #edit the content of the post
        new_content = request.data.get("content")
        if not new_content:
            return Response({"detail": "New content is required."}, status=400)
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
        


