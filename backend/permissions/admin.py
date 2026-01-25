from django.contrib import admin
from .models import Module, Permission, Role, RolePermission, UserRole, UserPermissionOverride


@admin.register(Module)
class ModuleAdmin(admin.ModelAdmin):
    list_display = ("name", "display_name")
    search_fields = ("name", "display_name")


@admin.register(Permission)
class PermissionAdmin(admin.ModelAdmin):
    list_display = ("codename", "module", "description")
    list_filter = ("module",)
    search_fields = ("codename", "description")


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ("name", "display_name", "description")
    search_fields = ("name", "display_name")


@admin.register(RolePermission)
class RolePermissionAdmin(admin.ModelAdmin):
    list_display = ("role", "permission", "state")
    list_filter = ("role", "permission__module", "state")
    search_fields = ("role__name", "permission__codename")


@admin.register(UserRole)
class UserRoleAdmin(admin.ModelAdmin):
    list_display = ("user", "role", "tenant", "created_at")
    list_filter = ("role", "tenant")
    search_fields = ("user__email", "role__name")


@admin.register(UserPermissionOverride)
class UserPermissionOverrideAdmin(admin.ModelAdmin):
    list_display = ("user", "permission", "state", "created_at")
    list_filter = ("state", "permission__module")
    search_fields = ("user__email", "permission__codename")
