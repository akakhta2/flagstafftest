import logging
from allauth.socialaccount.providers.google.views import GoogleOAuth2Adapter
from dj_rest_auth.registration.views import SocialLoginView
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from rest_framework.response import Response
from allauth.socialaccount.models import SocialAccount
from users.models import User
from rest_framework import status
from rest_framework.views import exception_handler
from django.conf import settings
from rest_framework.views import exception_handler as drf_exception_handler
from django.core.exceptions import MultipleObjectsReturned
from rest_framework.exceptions import ValidationError
from allauth.socialaccount.models import SocialToken
from rest_framework.views import APIView
from .api.v1.serializers import CustomPasswordResetConfirmSerializer
from dj_rest_auth.views import LoginView
from rest_framework.permissions import IsAuthenticated
from campaigns.models import Campaign, TwitterPost, InstagramPost, TikTokPost
# Set up logging
logger = logging.getLogger(__name__)

class GoogleLogin(SocialLoginView):
    authentication_classes = []
    permission_classes = []
    adapter_class = GoogleOAuth2Adapter
    client_class = OAuth2Client
    callback_url = settings.GOOGLE_CALLBACK_URL

    
    def get_response(self):
        try:
            user = self.request.user
            is_new_user = not user.last_login or (user.last_login - user.date_joined).total_seconds() < 10 
            
            if not user.name:
                logger.debug("User name is blank, attempting to populate from Google data")
                social_account = SocialAccount.objects.filter(user=user, provider='google').first()
                if social_account:
                    extra_data = social_account.extra_data
                    logger.debug(f"Extra Google data: {extra_data}")

                    user.name = extra_data.get("name", "") or f"{extra_data.get('given_name', '')} {extra_data.get('family_name', '')}".strip()
                    user.save()
                    logger.debug(f"User name populated: {user.name}")
                else:
                    logger.error(f"No social account found for user: {user.email}")

            response = super().get_response()

            # Inside get_response
            first_name = user.name.split()[0] if user.name else ""
            last_name = " ".join(user.name.split()[1:]) if len(user.name.split()) > 1 else ""

            # Add custom user details in the response if needed
            response.data["user"] = {
                "pk": user.id,
                "email": user.email,
                "first_name": first_name or "",  # Using name as first_name
                "last_name": last_name or "",  # Google doesn't provide last name separately
            }
            additional_data = {
                "tenant_type": user.tenant.get_tenant_type_display() if user.tenant else None,
                "role": user.role.display_name if user.role else None,
                "name": user.name if user.name else "",
                "brand": user.brand.brand_name if user.brand else None,
                "is_new_user": is_new_user,
            }
            response.data.update(additional_data)

            logger.debug(f"Response data: {response.data}")
            return response

 

        except Exception as e:
            logger.error(f"Error in GoogleLogin get_response: {str(e)}")
            return Response({"detail": "An error occurred during Google login."}, status=status.HTTP_400_BAD_REQUEST)


class CustomPasswordResetConfirmView(APIView):
    permission_classes = []
    def post(self, request, *args, **kwargs):
        serializer = CustomPasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"detail": "Password has been reset successfully."}, status=status.HTTP_200_OK)
   

class CustomLoginView(LoginView):

    def get_response(self):

        original_response = super().get_response()
        user = self.user

        extra_data={
            "tenant_type": user.tenant.get_tenant_type_display() if user.tenant else None,
            "role": user.role.display_name if user.role else None,
            "name": user.name,
            "brand": user.brand.brand_name if user.brand else None,
        }

        original_response.data.update(extra_data)
        return original_response

def handle_exception(self, exc):
        """
        Ensure errors always return in {"detail": "..."} format
        """
     
        if isinstance(exc, MultipleObjectsReturned):
            logger.error(f"Multiple records found in the database for Google provider: {str(exc)}")

        response = exception_handler(exc, self.get_exception_handler_context())
       
        if response is not None:
            # Flatten response into {"detail": "..."} if possible
            detail = response.data
            if isinstance(detail, dict):
                # grab first error message if dict
                first_error = None
                for v in detail.values():
                    if isinstance(v, list) and len(v) > 0:
                        first_error = v[0]
                        break
                    elif isinstance(v, str):
                        first_error = v
                        break
                detail = first_error or "An error occurred"
            elif isinstance(detail, list) and len(detail) > 0:
                detail = detail[0]

            response.data = {"detail": detail}
        else:
            # Fallback if no response generated
           
            response = Response({"detail": "An unexpected error occurred"}, status=status.HTTP_400_BAD_REQUEST)

        return response


class GetUserProfileView(APIView):
  

    def get(self, request, user_id):

        if not user_id:
            return Response({"detail": "User ID is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            target_user = User.objects.get(id=user_id)
            campaign_count = Campaign.objects.filter(created_by=target_user).count()
            # post_count = Post.objects.filter(created_by=target_user).count()
             # ✅ Post count (sum from all platform-specific tables)
            twitter_posts = TwitterPost.objects.filter(created_by=target_user).count()
            instagram_posts = InstagramPost.objects.filter(created_by=target_user).count()
            tiktok_posts = TikTokPost.objects.filter(created_by=target_user).count()
            post_count = twitter_posts + instagram_posts + tiktok_posts
            associated_brands = target_user.brand.brand_name if target_user.brand else None
            user_status = "active"
            if target_user.is_blocked:
                user_status = "inactive"
            if target_user.is_archived:
                user_status = "archived"
            
            

            user_data = {
                "id": target_user.id,
                "email": target_user.email,
                "name": target_user.name or "",
                "role": target_user.role.display_name if target_user.role else None,
                "tenant_type": target_user.tenant.get_tenant_type_display() if target_user.tenant else None,
                "campaign_count": campaign_count,
                "post_count": post_count,
                "status": user_status,
                "brands": [associated_brands],
                "image": "",
                "creditsUsage":{
                    "total": 2000,
                    "used": 200,                  
                }
            }
            return Response(user_data, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
        

class GetProfileDataView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        associated_brands = user.brand.brand_name if user.brand else None
       

        profile_data = {
            "name": user.name or "",
            "role": user.role.display_name if user.role else None,
            "tenant_type": user.tenant.get_tenant_type_display() if user.tenant else None,
            "brand": associated_brands, 
        }
        return Response(profile_data, status=status.HTTP_200_OK)