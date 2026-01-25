from django.urls import path
from .views import GoogleLogin,CustomPasswordResetConfirmView, GetUserProfileView, GetProfileDataView

urlpatterns = [
    path('google-login/', GoogleLogin.as_view(), name='google_login'),
    path('reset-password/confirm/', CustomPasswordResetConfirmView.as_view(), name='password_reset_confirm'),
    path('get-user-info/<int:user_id>/', GetUserProfileView.as_view(), name='get_user_info'),
    path('get-user-profile/', GetProfileDataView.as_view(), name='get_user_profile'),
]