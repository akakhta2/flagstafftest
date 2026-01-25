from functools import wraps
from rest_framework.response import Response
from rest_framework import status
from permissions.models import Permission, Role, RolePermission
from subscriptions.models import UserActivePlan
from datetime import datetime, timezone
def has_permission(module_name, action):

    def decorator(view_func):
        @wraps(view_func)
        def _wrapped_view(self, request, *args, **kwargs):
            user = request.user
            role = getattr(user, 'role', None)
            if not role:
                return Response({"detail": "User has no role assigned."}, status=status.HTTP_403_FORBIDDEN)
            
            codename = f"{module_name}_{action}"
            has_per = RolePermission.objects.filter(role=role, permission__codename=codename).exists()
            if not has_per:
                return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
            
            return view_func(self, request, *args, **kwargs)
        return _wrapped_view
    return decorator

def check_subscription_plan(resource_name):

    def decorator(view_func):
        @wraps(view_func)
        def _wrapped_view(self, request, *args, **kwargs):
            user = request.user

            #Check if user has a plan
            active_plan = (
                UserActivePlan.objects.filter(user=user, end_date__gte=datetime.now(timezone.utc)).first()
            )

            if not active_plan:
                return Response(
                    {"details":"No Active Subscription Plan Found." },
                    status=status.HTTP_403_FORBIDDEN,
                )
            
            #Dynamically get the remaining resource count
            remaining_attr = f"remaining_{resource_name}"
            remaining = getattr(active_plan, remaining_attr, None)

            if remaining is None:
                return Response(
                {"detail": f"You've reached the limit for {resource_name.replace('_', ' ')}."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            return view_func(self, request, *args, **kwargs)
        return _wrapped_view
    return decorator