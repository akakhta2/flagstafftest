from django.urls import path
from . import views

urlpatterns = [
    path('create-tenant/', views.CreateTenantView.as_view(), name='create_tenant'),
]
