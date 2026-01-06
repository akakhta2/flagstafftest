from django.urls import path, include
from . import views
from . import webhooks
urlpatterns = [
    path('get-subscriptions/', views.SubscriptionPlanListView.as_view(), name='get_subscriptions'),
    path('select-subsription-plan/', views.SelectSubscriptionPlanView.as_view(), name='select_subscription_plan'),
    path('subscribe/', views.SubscriptionPlanSubscribeView.as_view(), name='subscribe'),
    path('stripe-webhook/', webhooks.stripe_webhook, name='stripe_webhook'),
]