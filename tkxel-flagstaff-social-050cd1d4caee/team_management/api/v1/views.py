from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from users.models import User
from permissions.decorators import has_permission
from permissions.management.commands.helpers import get_allowed_invite_roles_for_role
from permissions.models import Role
from tenants.models import Tenant, EnterpriseTenant, BrandTenant, IndividualTenant
from rest_framework.permissions import IsAuthenticated
from team_management.models import TeamInvite
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import default_token_generator
from django.conf import settings
from django.core import signing
# users/utils/email_utils.py
from django.core.mail import send_mail
from django.conf import settings
from flagship_social.utils.pagination import StandardResultsSetPagination
from django.db.models import Max, Q
from urllib.parse import urlencode
from django.db import transaction
from socialaccounts.models import Account

class GetInviteOptionsView(APIView):
    permission_classes=[IsAuthenticated]

    def get(self, request):
        user = request.user
        inviter_role = getattr(user.role, 'name', None)
        if not inviter_role:
            return Response({"detail": "User role not found."}, status=status.HTTP_400_BAD_REQUEST)
        
        allowed_roles = get_allowed_invite_roles_for_role(inviter_role)

        brand_name = getattr(user.brand, 'brand_name', None)
        if not brand_name:
            return Response({"detail": "User brand not found."}, status=status.HTTP_400_BAD_REQUEST)

        data={
            "allowed_roles": allowed_roles,
            "allowed_brands": [brand_name]
        }
        return Response(data, status=status.HTTP_200_OK) 


def send_invite_email(recipient_email, invite_link):
    subject = "You're invited to join Flagstaff Social!"
    message = (
        f"Hi there!\n\n"
        f"You've been invited to join Flagstaff Social. "
        f"Click the link below to accept your invitation and set up your account:\n\n"
        f"{invite_link}\n\n"
        f"This link will expire in 7 days.\n\n"
        f"– The Flagstaff Social Team"
    )

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.EMAIL_HOST_USER,
        recipient_list=[recipient_email],
        fail_silently=False,
    )


class InviteUserView(APIView):

    permission_classes = [IsAuthenticated]

    @has_permission('user_management', 'invite')
    def post(slef, request):
        user = request.user
        target_email = request.data.get("email")
        target_role_name = request.data.get("role")
        target_role_id = request.data.get("role_id")
        brand_name = request.data.get("brand_name")

        if not target_email or not target_role_name:
            return Response({"detail": "Email and role are required."}, status=status.HTTP_400_BAD_REQUEST)
        
        inviter_role = user.role.name
        allowed_roles = get_allowed_invite_roles_for_role(inviter_role)
        if target_role_name not in allowed_roles:
            return Response({"detail": "You do not have permission to assign this role."}, status=status.HTTP_403_FORBIDDEN)
        
        try:
            brand_tenant = BrandTenant.objects.get(brand_name=brand_name)
        except BrandTenant.DoesNotExist:
            return Response({"detail": "Brand tenant not found."}, status=status.HTTP_404_NOT_FOUND)
        target_role_name = target_role_name.lower().replace(" ", "_")
        try:
            target_role = Role.objects.get(name=target_role_name)
        except Role.DoesNotExist:
            return Response({"detail": "Target role does not exist."}, status=status.HTTP_400_BAD_REQUEST)
        if user.tenant:
            user_tenant = user.tenant
        invite = TeamInvite.objects.create(
            email=target_email,
            role=target_role,
            invited_by=user,
            brand=brand_tenant,
            tenant = user_tenant,
        )
        frontend_url = getattr(settings, 'FRONTEND_URL_INVITE', 'http://localhost:5173/auth/accept-invitation')
        #Generate uuid and token
        uid = urlsafe_base64_encode(force_bytes(invite.pk))
        token = signing.dumps({"invite_id": invite.id})

        params= {
            "uid": uid,
            "token": token,
            "email": target_email
        }

        invite_link = f"{frontend_url}?{urlencode(params)}"
        print("Invite Link:", invite_link)
        send_invite_email(target_email, invite_link)

        return Response({"message": f"Invite sent to {target_email}",}, status=status.HTTP_200_OK)


class AcceptInviteView(APIView):
    permission_classes=[]
    def post(self, request):
        uid = request.data.get("uid")
        token = request.data.get("token")
        email = request.data.get("email")
        name = request.data.get("name")
        password = request.data.get("password")

        # ✅ Validate input
        if not all([uid, token, email, name, password]):
            return Response(
                {"detail": "All fields are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ✅ Decode and verify invite
        try:
            data = signing.loads(token, max_age=7 * 24 * 60 * 60)  # 7 days expiry
            invite_id = data.get("invite_id")
            invite = TeamInvite.objects.get(id=invite_id, email=email)
        except (TypeError, ValueError, OverflowError, TeamInvite.DoesNotExist):
            return Response(
                {"detail": "Invalid or expired invite link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ✅ Verify token integrity
        # if not default_token_generator.check_token(invite, token):
        #     return Response(
        #         {"detail": "Invalid or expired token."},
        #         status=status.HTTP_400_BAD_REQUEST,
        #     )

        # ✅ Prevent duplicate accounts
        if User.objects.filter(email=email).exists():
            return Response(
                {"detail": "User with this email already exists."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ✅ Fetch role (already a FK)
        role = invite.role

        # ✅ Create the user — no username field required
       # ✅ Directly create the user (no username required)
        user = User.objects.create(
            email=email,
            name=name,
            role=role,
            brand=invite.brand,
            tenant = invite.tenant,
        )
        user.set_password(password)
        user.save()

        # ✅ Mark invite as accepted
        invite.accepted = True
        invite.save()

        # ✅ Split full name into first/last (for consistent response)
        first_name = user.name.split()[0] if user.name else ""
        last_name = " ".join(user.name.split()[1:]) if len(user.name.split()) > 1 else ""
        brand_admin = invite.invited_by
        # Get all social accounts managed by this admin
        admin_accounts = Account.objects.filter(managed_by=brand_admin)

        ##
        # all_accounts = Account.objects.filter(tenanat=user.tenant)
        # for acc in all_accounts:
        #     acc.users.add(user)
        # ✅ Construct response payload
        response_data = {
            "message": "Invite accepted and account created successfully.",
            "user": {
                "id": user.id,
                "email": user.email,
                "first_name": first_name or "",
                "last_name": last_name or "",
                "role": user.role.name if user.role else None,
                "brand": user.brand.brand_name if user.brand else None,
                "tenant": user.tenant.name if user.tenant else None,
                "enterprise": user.enterprise.name if user.enterprise else None,
                "date_joined": user.date_joined,
            },
        }

        return Response(response_data, status=status.HTTP_201_CREATED)
class GetTeamMembersView(APIView):
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination

    def get(self, request):

        user = request.user

        # ✅ Ensure user has a brand
        if not user.brand:
            return Response(
                {"detail": "User does not belong to a brand."},
                status=status.HTTP_400_BAD_REQUEST,
            )

          # ✅ Extract query parameters
        search_query = request.query_params.get("search", "").strip()
        status_filter = request.query_params.get("status", "").lower().strip()
        page_number = request.query_params.get("pageNumber")
        page_size = request.query_params.get("pageSize")
        archived_only = request.query_params.get("archived", "false").lower() == "true"
        

        # ✅ Fetch brand users
        team_members_qs = (
            User.objects.filter(brand=user.brand)
            .select_related("role")
            .order_by("name")
        )

        if archived_only:
            team_members_qs = team_members_qs.filter(is_archived=True)
        else:
            team_members_qs = team_members_qs.filter(is_archived=False)

        
        # ✅ Apply search filter (name or email)
        if search_query:
            team_members_qs = team_members_qs.filter(
                Q(name__icontains=search_query) | Q(email__icontains=search_query)
            )

        # ✅ Serialize active members
        active_members_data = [
            {
                "id": member.id,
                "name": member.name,
                "email": member.email,
                "role": member.role.display_name if member.role else None,
                "status": (
                    "inactive" if member.is_blocked
                    else "archived" if member.is_archived
                    else "active"
                ),
                "is_active": member.is_active,
                "brand_name": [user.brand.brand_name],
                "date_joined": member.date_joined,

            }
            for member in team_members_qs
        ]

        # ✅ Fetch pending invites
        # pending_invites = TeamInvite.objects.filter(
        #     brand=user.brand, accepted=False
        # ).select_related("role")

        latest_invites = (
            TeamInvite.objects.filter(brand=user.brand, accepted=False)
            .values("email", "role")
            .annotate(latest_created_at=Max("created_at"))
        )

        # Fetch only the latest invite instances
        filtered_invites = TeamInvite.objects.filter(
            brand=user.brand,
            accepted=False,
            created_at__in=[i["latest_created_at"] for i in latest_invites],
        ).select_related("role")

        invited_members_data = [
            {
                "id": None,
                "name": None,
                "email": invite.email,
                "role": invite.role.display_name if invite.role else None,
                "status": "invited",
                "is_active": "False",
                "brand_name": [user.brand.brand_name],
                "date_joined": getattr(invite, "created_at", None),
            }
            for invite in filtered_invites
        ]

        all_members = active_members_data
        # ✅ Combine both
        if not archived_only:
            all_members = active_members_data + invited_members_data
        
        

        if status_filter in ["active", "invited", "inactive"]:
            all_members = [
                member for member in all_members if member["status"] == status_filter
            ]

        # ✅ Apply pagination manually (since we’re combining data lists)
        paginator = self.pagination_class()
        if page_size:
            paginator.page_size = int(page_size)
        paginated_page = paginator.paginate_queryset(all_members, request)

        paginated_response = paginator.get_paginated_response(paginated_page)

        paginated_response.data["brand_name"] = user.brand.brand_name

        # ✅ Response
        # response_data = {
        #     "total_members": len(all_members),
        #     "team_members": paginated_page,
        # }

        return paginated_response
    

class ToggleUserStatusView(APIView):
    permission_classes = [IsAuthenticated]

    @has_permission('user_management', 'disable')
    def post(self, request, user_id):
        user = request.user
        action = request.query_params.get("action", "").lower()

        if not action in ["block", "archive"]:
            return Response(
                {"detail": "Invalid action. Use 'block' or 'archive'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ✅ Ensure user has a brand
        if not user.brand:
            return Response(
                {"detail": "User does not belong to a brand."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ✅ Prevent self-archiving
        if user.id == user_id:
            if action == "block":
                return Response(
                    {"detail": "You cannot block your own account."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            else:
                return Response(
                    {"detail": "You cannot archive your own account."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        try:
            target_user = User.objects.get(id=user_id, brand=user.brand)
        except User.DoesNotExist:
            return Response(
                {"detail": "User not found in your brand."},
                status=status.HTTP_404_NOT_FOUND,
            )

        # ✅ Archive the user
        if action == "block":
            target_user.is_blocked = not target_user.is_blocked
            status_text = "inactive" if target_user.is_blocked else "unblocked"
        if action == "archive":
            target_user.is_archived = not target_user.is_archived
            status_text = "archived" if target_user.is_archived else "unarchived"
        

        # target_user.is_archived = not target_user.is_archived
        target_user.save()

        return Response(
            {"message": f"User {target_user.name} has been {status_text}."},
            status=status.HTTP_200_OK,
        )


class EditUserRoleBrandView(APIView):

    permission_classes = [IsAuthenticated]
    @has_permission('user_management', 'edit') 
    def post(self, request):
        acting_user = request.user
        target_email = request.data.get("email")
        new_role_name = request.data.get("role")
        new_brand_name = request.data.get("brand_name")

        # ✅ Validate input
        if not all([target_email, new_role_name, new_brand_name]):
            return Response(
                {"detail": "Email, role, and brand_name are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        
        # ✅ Prevent editing own role or brand
        if target_email.lower() == acting_user.email.lower():
            return Response(
                {"detail": "You cannot edit your own role or brand."},
                status=status.HTTP_403_FORBIDDEN,
            )
        
         # ✅ Find target user
        try:
            target_user = User.objects.select_related("role", "brand").get(email=target_email)
        except User.DoesNotExist:
            return Response(
                {"detail": f"User with email {target_email} not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        
         # ✅ Role validation
        normalized_role_name = new_role_name.lower().replace(" ", "_")
        try:
            new_role = Role.objects.get(name=normalized_role_name)
        except Role.DoesNotExist:
            return Response(
                {"detail": f"Role '{new_role_name}' does not exist."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        
         # ✅ Brand validation
        try:
            new_brand = BrandTenant.objects.get(brand_name=new_brand_name)
        except BrandTenant.DoesNotExist:
            return Response(
                {"detail": f"Brand '{new_brand_name}' not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        
             # ✅ Apply changes
        role_changed = target_user.role != new_role
        brand_changed = target_user.brand != new_brand

        if not (role_changed or brand_changed):
            return Response(
                {"detail": "No changes detected."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        
        # ✅ Save changes atomically
        with transaction.atomic():
            if role_changed:
                target_user.role = new_role
            if brand_changed:
                target_user.brand = new_brand
            target_user.save(update_fields=["role", "brand"])
        
        # ✅ Response payload
        response_data = {
            "message": "User updated successfully.",
            "user": {
                "id": target_user.id,
                "email": target_user.email,
                "name": target_user.name,
                "role": target_user.role.display_name if target_user.role else None,
                "brand": target_user.brand.brand_name if target_user.brand else None,
                "updated_by": acting_user.email,
            },
        }

        return Response(response_data, status=status.HTTP_200_OK)