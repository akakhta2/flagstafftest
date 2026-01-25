from django.urls import path, include

urlpatterns = [
    path('', include('team_management.api.v1.urls'))
]