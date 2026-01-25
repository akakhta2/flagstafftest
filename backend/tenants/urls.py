from django.urls import path, include

urlpatterns = [
    path('', include('tenants.api.v1.urls')),  # Ensure the API version path is correct
]
