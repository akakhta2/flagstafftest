# from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
# from rest_framework.exceptions import ValidationError
# from users.models import User

# class CustomSocialAccountAdapter(DefaultSocialAccountAdapter):
#     def pre_social_login(self, request, sociallogin):
#         email = sociallogin.user.email
#         if email and User.objects.filter(email=email).exists():
#             raise ValidationError("A user with this email already exists. Please log in instead.")


# from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
# from allauth.socialaccount.models import SocialToken

# class CustomSocialAccountAdapter(DefaultSocialAccountAdapter):
#     def save_user(self, request, sociallogin, form=None):
#         user = super().save_user(request, sociallogin, form)

#         # save Google access + refresh token
#         if sociallogin.token:
#             token = sociallogin.token
#             social_token, created = SocialToken.objects.get_or_create(
#                 account=sociallogin.account,
#                 app=token.app,
#                 defaults={
#                     "token": token.token,
#                     "token_secret": getattr(token, "token_secret", ""),  # <-- refresh_token
#                     "expires_at": token.expires_at,
#                 },
#             )
#             if not created:
#                 social_token.token = token.token
#                 social_token.token_secret = getattr(token, "token_secret", "")
#                 social_token.expires_at = token.expires_at
#                 social_token.save()

#         return user
