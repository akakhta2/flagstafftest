from django.urls import path, include
from . import views

urlpatterns = [
    path('get-socialaccounts-platforms/', views.SocialPlatformsView.as_view(), name='get_socialaccounts_platforms'),
    path('twitter/auth-url/', views.TwitterAuthUrl.as_view(), name='twitter_auth_url'),
    path('twitter/callback/', views.TwitterCallBack.as_view(), name='twitter_callback'),
    path('twitter/auth-url-OAuth1/', views.TwitterAuthUrlV1.as_view(), name='twitter_auth_url_oauth1'),
    path('twitter/callback-OAuth1/', views.TwitterCallbackV1.as_view(), name='twitter_callback_oauth1'),
    path('get-connected-accounts/', views.GetSocialAccountsView.as_view(), name='get_connected_accounts'),
]