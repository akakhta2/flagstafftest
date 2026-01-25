from django.urls import path
from .views import RolesPermissionsView

urlpatterns=[
    path("roles-permissions/", RolesPermissionsView.as_view(), name="roles_permissions"),
]