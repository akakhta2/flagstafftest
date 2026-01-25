from django.contrib import admin
from django.urls import path, include
from dj_rest_auth.views import PasswordResetConfirmView
from users.views import CustomLoginView


urlpatterns = [
    path('admin/', admin.site.urls),
     path('api/auth/login/',CustomLoginView.as_view(), name='custom_login'),  # Custom login view
    path('api/auth/', include('dj_rest_auth.urls')),  # login, logout, password change, etc.
    path('api/auth/registration/', include('dj_rest_auth.registration.urls')),  # signup
    path('api/auth/', include('users.urls')),  # Include users app for additional auth methods
    path('api/tenants/', include('tenants.urls')),  # Include tenants app
    path('api/auth/social/', include('allauth.socialaccount.urls')),
    path('api/subscriptions/', include('subscriptions.urls')),
    path('api/socialaccounts/', include('socialaccounts.urls')),  # Include socialaccounts app
    path('api/socialaccounts/', include('socialaccounts.urls')),  # Include socialaccounts app
     path(
        'api/auth/password/reset/confirm/<uidb64>/<token>/',
        PasswordResetConfirmView.as_view(),
        name='password_reset_confirm',
    ),
    path('api/team-management/', include('team_management.urls')),  # Include team management app
    path('api/permissions/', include('permissions.urls')),  # Include permissions app
    path('api/campaigns/', include('campaigns.urls')),  # Include campaigns app
]
