from django.db import models
from django.conf import settings 
from tenants.models import Tenant

# Module Model (Represents features of the app like "Campaign Management")
class Module(models.Model):
    name = models.CharField(max_length=100, unique=True)
    display_name = models.CharField(max_length=150, blank=True, null=True)

    def __str__(self):
        return self.name

# Permission Model (Defines actions for each module like "Create", "Edit", "Delete")
class Permission(models.Model):
    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name='permissions')
    codename = models.CharField(max_length=100, unique=True)
    description = models.TextField(max_length=255, blank=True, null=True)
    def __str__(self):
        return f"{self.module.name} - {self.codename}"

# Role Model (Represents roles like "Admin", "Manager")
class Role(models.Model):
    name = models.CharField(max_length=50, unique=True)
    display_name = models.CharField(max_length=100, blank=True, null=True)
    description = models.TextField(max_length=255, blank=True, null=True)

    def __str__(self):
        return self.name

# RolePermission Model (Links roles to permissions)
class RolePermission(models.Model):
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='role_permissions')
    permission = models.ForeignKey(Permission, on_delete=models.CASCADE, related_name='permission_roles')
    state = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.role.name} - {self.permission.module.name} - {self.permission.codename}"

    class Meta:
        unique_together = ('role', 'permission')


class UserRole(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='user_roles')
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='role_users')
    created_at = models.DateTimeField(auto_now_add=True)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='user_roles', null=True, blank=True)

    class Meta:
        unique_together = ('user', 'role')


class UserPermissionOverride(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='permission_overrides')
    permission = models.ForeignKey(Permission, on_delete=models.CASCADE, related_name='user_overrides')
    state = models.BooleanField()  # True for grant, False for revoke
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'permission')
