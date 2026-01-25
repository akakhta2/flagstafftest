# subscriptions/api/v1/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from socialaccounts.models import SocialPlatform
from .serializers import SocialPlatformSerializer, AccountSerializer
from rest_framework.permissions import IsAuthenticated
import jwt, urllib.parse
from socialaccounts.utils import generate_pkce_pair
from django.conf import settings
from users.models import User
import requests
from socialaccounts.models import Account
import time
import base64
from datetime import datetime
from requests_oauthlib import OAuth1Session
from django.core.cache import cache
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
import boto3
from botocore.exceptions import ClientError
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
import certifi
from django.db.models import Q
from permissions.decorators import has_permission
def get_presigned_url(file_name, expiration=3600):
    """Generate presigned URL for a private S3 object"""
    s3_client = boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.AWS_S3_REGION_NAME,
    )
    try:
        url = s3_client.generate_presigned_url(
            "get_object",
            Params={
                "Bucket": settings.AWS_STORAGE_BUCKET_NAME,
                "Key": file_name,
            },
            ExpiresIn=expiration,
        )
        return url
    except ClientError as e:
        print(f"⚠️ Error generating presigned URL: {e}")
        return None

class SocialPlatformsView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        platforms = []
            
        for choice in SocialPlatform.choices:
            is_enabled = True if choice[0] == 'twitter' else False
            platforms.append(
            {
                "value": choice[0],
                "label": choice[1],
                "is_enabled": is_enabled
            }
            )
        
        
        return Response(platforms, status=200)
    

class TwitterAuthUrl(APIView):
    permission_classes = [IsAuthenticated]

    # @has_permission('social_account','connect')
    def get(self,request):
        code_verifier, code_challenge = generate_pkce_pair()
        request.session['twitter_code_verifier'] = code_verifier

        state_playload = {"user_id": request.user.id}
        state = jwt.encode(state_playload, settings.SECRET_KEY , algorithm='HS256')

        params={
            "response_type": "code",
            "client_id": settings.TWITTER_CLIENT_ID,
            "redirect_uri": settings.TWITTER_REDIRECT_URI,
            "scope": "tweet.read tweet.write users.read offline.access",
            "state": state,
            "code_challenge": code_challenge,
            "code_challenge_method": "S256"
        }

        auth_url = f"https://twitter.com/i/oauth2/authorize?{urllib.parse.urlencode(params)}"

        return Response({"auth_url": auth_url,"state": state, "code_verifier":code_verifier}, status=200)
    

class TwitterCallBack(APIView):

    permission_classes = [IsAuthenticated]
    def post(self, request):
        code = request.data.get("code")
        state = request.data.get("state")
        code_verifier = request.data.get("code_verifier")

        if not code or not state:
            return Response({"error": "Code and state are required"}, status=400)
        
        state_playload = {"user_id": request.user.id}
        print("state_payload", state_playload)
        
        try:
            state_data = jwt.decode(state, settings.SECRET_KEY, algorithms=['HS256'])
            user = User.objects.get(id=state_data['user_id'])
            # print("User", user)
        except (jwt.ExpiredSignatureError, jwt.DecodeError, User.DoesNotExist):
            return Response({"error": "Invalid state parameter"}, status=400)

        # code_verifier = request.session.get('twitter_code_verifier')

        if not code_verifier:
            return Response({"error": "Code verifier not found in session"}, status=400)

        token_url = settings.TWITTER_TOKEN_URL

        client_creds = f"{settings.TWITTER_CLIENT_ID}:{settings.TWITTER_CLIENT_SECRET}"
        b64_creds = base64.b64encode(client_creds.encode()).decode()
        headers = {
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": f"Basic {b64_creds}",
        }

       
        data = {
            "code": code,
            "grant_type": "authorization_code",
            "client_id": settings.TWITTER_CLIENT_ID,
            "redirect_uri": settings.TWITTER_REDIRECT_URI,
             "code_verifier": code_verifier
        }


        response = requests.post(token_url, data=data, headers=headers, verify=False )
        tokens = response.json()
        access_token = tokens.get("access_token")
        refresh_token = tokens.get("refresh_token")
        expires_in = tokens.get("expires_in")
        if not access_token:
            return Response({"error": "Failed to obtain access token"}, status=400)
        expiration_time = datetime.fromtimestamp(int(time.time()) + expires_in)



        #Fetch Twitter user ID
        profile_resp=requests.get(
            settings.TWITTER_GET_USER_URL,
            params={
                "user.fields": "id,name,username,profile_image_url",
            },
            headers={
                "Authorization": f"Bearer {access_token}"
            }
        )

        profile = profile_resp.json()
        profile_data = profile["data"]
        profile_image_url = profile_data.get("profile_image_url")
        #save in DB
        account, _ =  Account.objects.update_or_create(
            user=user,
            account_holder_name=profile['data']['name'],
            social_platform='twitter',
            social_username=profile['data']['username'],
            # profile_image_url = profile['data']['profile_image_url'],
            profile_image_url =profile_image_url,
            defaults={
                "social_user_id": profile['data']['id'],
                "access_token": access_token,
                "refresh_token": refresh_token,
                "expires_at": expiration_time,
                "managed_by": user
            }
        )

        return Response({
            "account": {
                "id": account.id,
                "name": account.account_holder_name,
                "profile_image": account.profile_image_url,
                "platform": account.social_platform,
                "username_twitter": account.social_username,
            },
            "tokens": {
                "access_token": access_token,
                "refresh_token": refresh_token,
                "expires_at": expiration_time,
            }
        }, status=200)


        
class GetSocialAccountsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        # accounts = Account.objects.filter(
        #     Q(user=user) | Q(managed_by=user) | Q(users=user)
        # ).distinct()
        accounts = Account.objects.filter(tenant=user.tenant)
        serialized_accounts = AccountSerializer(accounts, many=True)
        return Response(serialized_accounts.data, status=200)
    

class TwitterAuthUrlV1(APIView):
    # permission_classes = [IsAuthenticated]

    def get(self, request):
        """
        Step 1: Initiate OAuth1.0a flow.
        Returns same response format as OAuth2 TwitterAuthUrl.
        """
        try:
            oauth = OAuth1Session(
                settings.TWITTER_CONSUMER_KEY,
                client_secret=settings.TWITTER_CONSUMER_SECRET,
                callback_uri=settings.TWITTER_REDIRECT_URI,
            )

            # Get temporary request token
            request_token = oauth.fetch_request_token("https://api.twitter.com/oauth/request_token",   verify=certifi.where() )
            request.session["twitter_request_token"] = request_token
            # store temporarily by oauth_token
            cache.set(f"twitter_req_{request_token['oauth_token']}", request_token, timeout=600)
            # Encode state payload (same as OAuth2)
            state_payload = {"user_id": request.user.id}
            state = jwt.encode(state_payload, settings.SECRET_KEY, algorithm="HS256")

            # Build auth URL
            auth_url = oauth.authorization_url("https://api.twitter.com/oauth/authorize")

            # Return exact same key names as OAuth2
            return Response({
                "auth_url": auth_url,
                "state": state,
                "code_verifier": request_token["oauth_token"],  # mimic OAuth2 param name
            }, status=200)

        except Exception as e:
            import traceback
            print("🔥 OAuth1 Error Traceback 🔥")
            traceback.print_exc()
            return Response({"error": f"Failed to initiate Twitter OAuth1 flow: {str(e)}"}, status=400)

        

class TwitterCallbackV1(APIView):
    # permission_classes = [IsAuthenticated]

    def post(self, request):
        """
        Step 2: Handle OAuth1.0a callback.
        Mirrors OAuth2 callback parameter names and response shape.
        """
        # Match OAuth2 param names
        # code = request.data.get("code")  # maps to oauth_verifier
        state = request.data.get("state")
        code_verifier = request.data.get("code_verifier")  # maps to oauth_token
        oauth_token = request.data.get("code_verifier")  # oauth_verifier
        request_token = cache.get(f"twitter_req_{oauth_token}")
        oauth_verifier = request.data.get("code")  # maps to oauth_verifier
        # if not code or not state or not code_verifier:
        #     return Response({"error": "code, state, and code_verifier are required."}, status=400)

        # Decode JWT
        try:
            state_data = jwt.decode(state, settings.SECRET_KEY, algorithms=["HS256"])
            user = User.objects.get(id=state_data["user_id"])
        except (jwt.DecodeError, User.DoesNotExist):
            return Response({"error": "Invalid state parameter."}, status=400)

        # Retrieve request token
        # request_token = request.session.get("twitter_request_token")
        if not request_token:
            return Response({"error": "Request token not found in session."}, status=400)

        try:
            oauth = OAuth1Session(
                settings.TWITTER_CONSUMER_KEY,
                client_secret=settings.TWITTER_CONSUMER_SECRET,
                resource_owner_key=request_token["oauth_token"],
                resource_owner_secret=request_token["oauth_token_secret"],
                verifier=oauth_verifier,  # "code" == oauth_verifier
            )

            # Exchange for permanent tokens
            tokens = oauth.fetch_access_token("https://api.twitter.com/oauth/access_token")
            access_token = tokens.get("oauth_token")
            access_token_secret = tokens.get("oauth_token_secret")
            screen_name = tokens.get("screen_name")
            user_id = tokens.get("user_id")

            if not access_token:
                return Response({"error": "Failed to obtain access token"}, status=400)
            
            existing_account = Account.objects.filter(
                social_platform="twitter",
                social_user_id = user_id,
            )
            if existing_account.exists():
                return Response({"error": "This Twitter account is already linked to another user."}, status=400)
            
            # if tenant is None:

            # Fetch profile (optional)
            profile_url = f"https://api.twitter.com/1.1/users/show.json?screen_name={screen_name}"
            profile_resp = oauth.get(profile_url)
            profile_data = profile_resp.json() if profile_resp.status_code == 200 else {}

            profile_name = profile_data.get("name", screen_name)
            profile_image_url = profile_data.get("profile_image_url_https")

            s3_url = None
            if profile_image_url:
                try:
                    image_resp = requests.get(profile_image_url)
                    if image_resp.status_code == 200:
                        file_name = f"twitter_profiles/{user.id}_{screen_name}.jpg"
                        file_content = ContentFile(image_resp.content)
                        s3_path = default_storage.save(file_name, file_content)
                        s3_key = s3_path
                except Exception as e:
                    print(f"Failed to fetch/store profile image: {str(e)}")

            # Save to DB
            account, _ = Account.objects.update_or_create(
                user=user,
                social_platform="twitter",
                social_username=screen_name,
                tenant = user.tenant,
                defaults={
                    "social_user_id": user_id,
                    "access_token": access_token,
                    "access_token_secret": access_token_secret,
                    # "auth_version": "oauth1",
                    "account_holder_name": profile_name,
                    "profile_image_url": s3_url or profile_image_url,
                    "managed_by": user,
                }
            )
            #profile_image_presigned_url = get_presigned_url(s3_key) if s3_key else profile_image_url
            # Same response structure as OAuth2
            return Response({
                "account": {
                    "id": account.id,
                    "name": account.account_holder_name,
                    # "profile_image":profile_image_presigned_url,
                    "platform": account.social_platform,
                    "username_twitter": account.social_username,
                },
                "tokens": {
                    "access_token": access_token,
                    "refresh_token": access_token_secret,  # mimic structure
                    "expires_at": None,  # OAuth1 doesn't expire
                }
            }, status=200)

        except Exception as e:
            return Response({"error": f"OAuth1 callback failed: {str(e)}"}, status=400)