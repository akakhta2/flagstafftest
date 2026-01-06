# permissions/serializers.py
from rest_framework import serializers
from .models import Role, Permission, RolePermission, Module


class PermissionSerializer(serializers.ModelSerializer):
    module_name = serializers.CharField(source="module.display_name", read_only=True)

    class Meta:
        model = Permission
        fields = ["id", "codename", "description", "module_name"]


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ["id", "name", "display_name", "description"]


class RolePermissionSerializer(serializers.ModelSerializer):
    role_name = serializers.CharField(source="role.display_name", read_only=True)
    permission_info = PermissionSerializer(source="permission", read_only=True)

    class Meta:
        model = RolePermission
        fields = ["id", "role_name", "permission_info", "state"]
