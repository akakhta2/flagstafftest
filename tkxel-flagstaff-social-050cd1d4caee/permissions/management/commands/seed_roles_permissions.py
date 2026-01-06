from django.core.management.base import BaseCommand
from permissions.models import Role, Permission, RolePermission, Module

class Command(BaseCommand):
    help = 'Seed initial roles and permissions'

    def handle(self, *args, **options):

        #MODULES
        modules=[
            ("subscription", "Subscription & Billing"),
            ("brand_management", "Brand Management"),
            ("social_account", "Social Account Connections"),
            ("user_management", "User Management"),
            ("credits", "Credits"),
            ("campaigns", "Campaigns"),
            ("posts", "Posts"),
            ("approvals", "Approvals"),
            ("analytics_reporting", "Analytics & Reporting"),
            ("tenant_management", "Tenant Management"),
        ]

        module_objs = {}
        for name, display in modules:
            obj, _ = Module.objects.get_or_create(name=name, defaults={"display_name": display})
            module_objs[name] = obj

        self.stdout.write(self.style.SUCCESS('Modules seeded successfully.'))
        
        #PERMISSIONS
        permissions = [
    # Subscription
    ("subscription", "subscription_change_tier", "Change subscription tier & payment method"),
    ("subscription", "subscription_view_subscription", "View subscription tier only"),
    ("subscription", "subscription_view_contract_details", "View contract Details + card details"),

    # Brand Management
    ("brand_management", "brand_management_create", "Create Brand"),
    ("brand_management", "brand_management_edit", "Edit Brand"),
    ("brand_management", "brand_management_delete", "Delete Brand"),
    ("brand_management", "brand_management_deactivate", "Deactivate Brand"),
    ("brand_management", "brand_management_deactivate_all", "Deactivate All Brands"),
    ("brand_management", "brand_management_view", "View Brand Details"),

    # Social Account
    ("social_account", "social_account_connect", "Connect Account"),
    ("social_account", "social_account_disconnect", "Disconnect Account"),
    ("social_account", "social_account_view", "View Connected Accounts"),

    # User Management
    ("user_management", "user_management_invite", "Invite Users"),
    ("user_management", "user_management_disable", "Disable Users"),
    ("user_management", "user_management_change_roles", "Change Roles"),
    ("user_management", "user_management_edit", "Edit User"),
    ("user_management", "user_management_edit_own_profile", "Edit own settings only"),
    ("user_management", "user_management_view", "View Users"),

    # Credits
    ("credits", "credits_purchase", "Purchase Credits"),
    ("credits", "credits_view_consume", "View & Consume Credits"),
    ("credits", "credits_reallocate", "Reallocate Credits"),
    ("credits", "credits_change", "Change Subscription tier & payment method"),

    # Campaigns
    ("campaigns", "campaigns_full_draft", "Full draft"),
    ("campaigns", "campaigns_draft", "Draft"),
    ("campaigns", "campaigns_edit", "Edit Campaigns"),
    ("campaigns", "campaigns_post", "Post Campaigns"),
    ("campaigns", "campaigns_pause", "Pause Campaigns"),
    ("campaigns", "campaigns_cancel", "Cancel Campaigns"),
    ("campaigns", "campaigns_view", "View Campaigns"),
    ("campaigns", "campaigns_view_own", "View Own Campaigns"),
    ("campaigns", "campaigns_schedule", "Schedule Campaigns"),

    # Posts
    ("posts", "posts_full_draft", "Full Draft"),
    ("posts", "posts_draft", "Draft"),
    ("posts", "posts_edit", "Edit Posts"),
    ("posts", "posts_post", "Post Content"),
    ("posts", "posts_pause", "Pause Post"),
    ("posts", "posts_cancel", "Cancel Post"),
    ("posts", "posts_view", "View Posts"),
    ("posts", "posts_view_own", "View Own Posts"),
    ("posts", "posts_schedule", "Schedule Posts"),

    # Approvals
    ("approvals", "approvals_full_access", "Full Access to Approvals"),
    ("approvals", "approvals_view", "View Approvals"),
    ("approvals", "approvals_submit_approval", "Must Submit for Approval"),

    # Analytics & Reporting
    ("analytics_reporting", "analytics_reporting_view_analytics", "View Analytics"),

    # Tenant Management
    ("tenant_management", "tenant_management_full_access", "Full Access to Tenant Management"),
    ("tenant_management", "tenant_management_change_tier", "Change Subscription Tier and Payment Method"),
]


        permission_objs = {}
        for module_name, codename, desc in permissions:
            module = module_objs[module_name]
            perm, _ = Permission.objects.get_or_create(
                module=module,
                codename=codename,
                defaults={"description": desc}
            )
            permission_objs[codename] = perm

        self.stdout.write(self.style.SUCCESS("✅ Permissions seeded."))
        
        #ROLES
        roles=[
            ("brand_admin", "Brand Admin"),
            ("manager", "Manager"),
            ("team_member", "Team Member"),
            ("view_only", "View Only"),
            ("enterprise_admin", "Enterprise Admin"),
            ("flagstaff_social_admin", "Flagstaff Social Admin"),
        ]

        role_objs = {}
        for name, display in roles:
            obj, _ = Role.objects.get_or_create(name=name, defaults={"display_name": display})
            role_objs[name] = obj

        self.stdout.write(self.style.SUCCESS("✅ Roles seeded."))


        #ROLE PERMISSIONS
        role_permission_map = {
            "brand_admin": [
               "subscription_change_tier","brand_management_create","brand_management_edit","brand_management_delete",
               "brand_management_deactivate","brand_management_view","social_account_connect","social_account_disconnect",
               "social_account_view","user_management_invite","user_management_disable","user_management_change_roles","user_management_edit",
                "credits_purchase","credits_view_consume","campaigns_full_draft","campaigns_edit","campaigns_post","campaigns_pause","campaigns_cancel","campaigns_view",
                "campaigns_schedule","posts_full_draft","posts_edit","posts_post","posts_pause","posts_cancel","posts_view","posts_schedule", "approvals_full_access",
                "analytics_reporting_view_analytics"
            ],
            "manager":[
                "subscription_change_tier", "brand_management_edit", "social_account_connect", "user_management_invite","user_management_disable","user_management_change_roles","user_management_edit",
                "credits_view_consume","campaigns_full_draft","campaigns_edit","campaigns_post","campaigns_pause","campaigns_cancel","campaigns_view_own",
                "campaigns_schedule","posts_full_draft","posts_edit","posts_post","posts_pause","posts_cancel","posts_view_own","posts_schedule", "approvals_full_access", "analytics_reporting_view_analytics",
            ],
            "team_member":[
                "subscription_view_subscription", "brand_management_view", "social_account_view", "user_management_edit_own_profile","credits_view_consume", "posts_draft","posts_edit","posts_view_own","posts_schedule", 
                "approvals_submit_approval", "analytics_reporting_view_analytics"
            ],
            "view_only":[
                "brand_management_view", "social_account_view", "user_management_view", "campaigns_view_own","posts_view_own", "analytics_reporting_view_analytics",
                "credits_change", "campaigns_view", "posts_view", "approvals_view", "analytics_reporting_view_analytics", "tenant_management_change_tier"
            ],
            "enterprise_admin":[
                "subscription_view_contract_details", "brand_management_create","brand_management_edit","brand_management_delete",
               "brand_management_deactivate_all","brand_management_view","social_account_connect","social_account_disconnect","user_management_invite","user_management_disable","user_management_change_roles","user_management_edit",
               "credits_purchase","credits_view_consume","credits_reallocate","campaigns_full_draft","campaigns_edit","campaigns_post","campaigns_pause","campaigns_cancel","campaigns_view",
               "campaigns_schedule","posts_full_draft","posts_edit","posts_post","posts_pause","posts_cancel","posts_view","posts_schedule", "approvals_full_access",
               "analytics_reporting_view_analytics", "tenant_management_full_access", "tenant_management_change_tier"
            ],
            "flagstaff_social_admin":[
                "subscription_change_tier","brand_management_create","brand_management_edit","brand_management_delete",
               "brand_management_deactivate_all","brand_management_view","social_account_connect","social_account_disconnect",
               "social_account_view","user_management_invite","user_management_disable","user_management_change_roles","user_management_edit",
                "credits_purchase","credits_view_consume","campaigns_full_draft","campaigns_edit","campaigns_post","campaigns_pause","campaigns_cancel","campaigns_view",
                "campaigns_schedule","posts_full_draft","posts_edit","posts_post","posts_pause","posts_cancel","posts_view","posts_schedule", "approvals_full_access",
                "analytics_reporting_view_analytics", "tenant_management_full_access", "tenant_management_change_tier"
            ],



        }

        for role_name, perm_codenames in role_permission_map.items():
            role = role_objs[role_name]
            for code in perm_codenames:
                perm = permission_objs.get(code)
                if perm:
                    RolePermission.objects.get_or_create(role=role, permission=perm, defaults={"state": True})

        self.stdout.write(self.style.SUCCESS("✅ RolePermissions seeded."))
        self.stdout.write(self.style.SUCCESS("🎉 All roles, permissions, and modules seeded successfully!"))

        