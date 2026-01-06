from django.urls import path, include

urlpatterns = [
    path('', include('subscriptions.api.v1.urls')),
    # path('campaigns/', include('campaigns.api.v1.urls')),  # <- add this
]