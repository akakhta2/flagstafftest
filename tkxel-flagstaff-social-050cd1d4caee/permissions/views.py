from collections import defaultdict
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Role, RolePermission
from .serializers import RolePermissionSerializer


class RolesPermissionsView(APIView):
    def get(self, request):
        roles = Role.objects.all()
        result = []

        # Mapping DB module names → frontend keys
        module_keys = {
            "Subscription & Billing": "subscription",
            "Brand Management": "brand_management",
            "Social Account Connections": "social_accounts",
            "User Management": "user_management",
            "Credits": "credits",
            "Campaigns": "campaigns",
            "Posts": "posts",
            "Approvals": "approvals",
            "Analytics & Reporting": "analytics_and_reportings",
            "Tenant Management": "tenant_management",
        }

        for role in roles:
            role_permissions = (
                RolePermission.objects
                .filter(role=role)
                .select_related('permission__module')
            )
            serializer = RolePermissionSerializer(role_permissions, many=True)

            # Start with empty strings for all expected modules
            role_data = {"role": role.name}
            for key in module_keys.values():
                role_data[key] = ""

            # Collect permissions in lists temporarily
            temp_permissions = defaultdict(list)
            for perm in serializer.data:
                module_name = perm["permission_info"]["module_name"]
                description = perm["permission_info"]["description"]
                mapped_key = module_keys.get(module_name)
                if mapped_key:
                    temp_permissions[mapped_key].append(description)

            # Convert lists to comma-separated strings
            for key in module_keys.values():
                role_data[key] = ", ".join(temp_permissions[key])

            result.append(role_data)

        return Response({"roles": result})
