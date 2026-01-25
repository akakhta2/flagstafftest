from django.urls import path, include

urlpatterns = [
     path('', include('campaigns.api.v1.urls')),
     path('', include('campaigns.api.v2.urls')),
]