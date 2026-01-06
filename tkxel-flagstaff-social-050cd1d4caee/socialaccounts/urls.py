from django.urls import path, include
from . import views

urlpatterns = [
    path('', include('socialaccounts.api.v1.urls'))
]