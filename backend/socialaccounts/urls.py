from django.urls import path, include
from . import views
from .views import *

urlpatterns = [
    path('', include('socialaccounts.api.v1.urls')),
 
]