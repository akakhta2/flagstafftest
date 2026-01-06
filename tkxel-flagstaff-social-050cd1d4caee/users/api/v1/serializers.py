from dj_rest_auth.registration.serializers import RegisterSerializer
from rest_framework import serializers
from django.contrib.auth import get_user_model
from dj_rest_auth.serializers import PasswordResetSerializer
from django.conf import settings
from allauth.account.adapter import get_adapter
from users.models import User 
from django.core.mail import send_mail
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import default_token_generator
from rest_framework.permissions import IsAuthenticated
class UserRegisterSerializer(RegisterSerializer):
    username = None
    name = serializers.CharField(required=False, allow_blank=True)
    
    def validate_email(self, email):
        User = get_user_model()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError("A user with that email already exists.")
        return email
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

    def get_cleaned_data(self):
        data_dict = super().get_cleaned_data()
        data_dict['name'] = self.validated_data.get('name', '')
        return data_dict

    def custom_signup(self, request, user):
        user.name = self.cleaned_data.get('name', '')
        user.save()

class CustomPasswordResetSerializer(PasswordResetSerializer):
    permission_classes = []
    def save(self):
        request = self.context.get('request')
        email = self.validated_data['email']
        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173/auth/forget-password/setup-new-password')

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Always pretend email was sent for security reasons
            return

        # Generate uid and token
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)

        # ✅ Build frontend reset link with query params
        reset_url = f"{frontend_url}?uid={uid}&token={token}"

        # Send email
        subject = "Reset your password"
        message = f"""
Hello!

Click the link below to reset your password:
{reset_url}

If you didn’t request this, please ignore this email.
"""
        send_mail(subject, message.strip(), settings.EMAIL_HOST_USER, [email])


class CustomPasswordResetConfirmSerializer(serializers.Serializer):
    permission_classes = []
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password1 = serializers.CharField(write_only=True)
    new_password2 = serializers.CharField(write_only=True)

    def validate(self, attrs):
        uid = attrs.get("uid")
        token = attrs.get("token")
        password1 = attrs.get("new_password1")
        password2 = attrs.get("new_password2")

        if password1 != password2:
            raise serializers.ValidationError({"password": "Passwords do not match."})

        try:
            uid = urlsafe_base64_decode(uid).decode()
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            raise serializers.ValidationError({"uid": "Invalid UID."})

        if not default_token_generator.check_token(user, token):
            raise serializers.ValidationError({"token": "Invalid or expired token."})

        if user.check_password(password1):
            raise serializers.ValidationError({"password": "New password must be different from the old password."})

        attrs["user"] = user
        return attrs

    def save(self):
        user = self.validated_data["user"]
        password = self.validated_data["new_password1"]
        user.set_password(password)
        user.save()
        return user