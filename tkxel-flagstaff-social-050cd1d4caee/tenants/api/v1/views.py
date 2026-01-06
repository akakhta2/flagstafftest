from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from tenants.models import Tenant, EnterpriseTenant, BrandTenant, IndividualTenant
from tenants.api.v1.serializers import (
    TenantSerializer,
    EnterpriseTenantSerializer,
    BrandTenantSerializer,
    IndividualTenantSerializer,
)
from permissions.models import Role


class CreateTenantView(APIView):
    permission_classes = [IsAuthenticated]

    ALLOWED_INDUSTRIES = [
    "Retail & E-Commerce",
    "Consumer Goods",
    "Hospitality & Travel",
    "Media, Entertainment & Sports",
    "Restaurants & Food Services",
    "Real Estate",
    "Healthcare & Wellness",
    "Education & E-Learning",
    "Nonprofits & Charities",
    "Financial Services / Fintech",
    "Automotive",
    "Events & Conferences",
    "Technology & SaaS Companies",
    "Fashion & Beauty",
    "Marketing & Advertising Agencies",
    "Others",
    ]


    ALLOWED_GOALS = [
    "Increase Awareness",
    "Boost Sales",
    "Track & Analyze Performance",
    "Streamline Content Creation",
    "Automate Posting & Scheduling",
    "Enhance Team Collaboration",
    "Others"
]

    def post(self, request, *args, **kwargs):

        user = request.user

        tenant_type = request.data.get("tenant_type")
        name = request.data.get("name", "")
        industry = request.data.get("industry", "")
        custom_industry = request.data.get("custom_industry", "")
        timezone = request.data.get("timezone", "UTC")
        custom_goal = request.data.get("custom_goal", "")
        tell_us_more = request.data.get("tell_us_more", "")
        goals = request.data.get("goals", [])

        if tenant_type not in [Tenant.ENTERPRISE, Tenant.BRAND, Tenant.INDIVIDUAL]:
            return Response({"error": "Invalid tenant_type"}, status=status.HTTP_400_BAD_REQUEST)

        if industry not in self.ALLOWED_INDUSTRIES:
            return Response({"error": "Invalid industry"}, status=status.HTTP_400_BAD_REQUEST)
    
        if industry == "Others":
            if not custom_industry or not custom_industry.strip():
                return Response({"error": "custom_industry is    required when industry is 'Others'"}, status=status.HTTP_400_BAD_REQUEST)
            industry_to_use = custom_industry.strip()
        else:
            industry_to_use = industry
        

        if isinstance(goals, str):
            goals = [goals]
        if not isinstance(goals, list):
            return Response({"error": "goals must be a list or a single string"}, status=status.HTTP_400_BAD_REQUEST)

        #Validate goals
        invalid_goals = [g for g in goals if g not in self.ALLOWED_GOALS]
        if invalid_goals:
            return Response({"error": f"Invalid goals: {', '.join(invalid_goals)}"}, status=status.HTTP_400_BAD_REQUEST)
        



        # Create Tenant
        tenant_data = {
            "name": name,
            "tenant_type": tenant_type,
            "timezone": timezone
        }

        tenant_serializer = TenantSerializer(data=tenant_data)

        if not tenant_serializer.is_valid():
            return Response(tenant_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        tenant = tenant_serializer.save()

        # Common profile data
        base_profile_data = {
            "tenant": tenant.id,
            "industry": industry_to_use,
            "timezone": timezone,
            "goals": goals,
            "tell_us_more": tell_us_more
        }
        user.tenant = tenant
        

        if tenant_type == Tenant.ENTERPRISE:
            profile_data = {
                **base_profile_data,
                "enterprise_name": name
            }
            profile_serializer = EnterpriseTenantSerializer(data=profile_data)

        elif tenant_type == Tenant.BRAND:
            profile_data = {
                **base_profile_data,
                "brand_name": name,
                "enterprise": None
            }
            profile_serializer = BrandTenantSerializer(data=profile_data)

        elif tenant_type == Tenant.INDIVIDUAL:
            profile_data = {
                **base_profile_data,
                "name": name,
                "brand": None,
                "enterprise": None
            }
            
            profile_serializer = IndividualTenantSerializer(data=profile_data)

        # Validate and save profile
        if profile_serializer.is_valid():
            profile = profile_serializer.save()

            

            # Add name/brand_name/enterprise_name based on type
            # Unified name extraction based on tenant_type
            if tenant_type == Tenant.ENTERPRISE:
                unified_name = profile.enterprise_name
                user.enterprise = profile
                user.brand = None
            elif tenant_type == Tenant.BRAND:
                unified_name = profile.brand_name
                user.brand = profile
                user.enterprise = None

                # Assign 'Brand Admin' role to the user
                brand_admin_role, created = Role.objects.get_or_create(
                    name="brand_admin", 
                    defaults={"display_name": "Brand Admin"}
                )
                if brand_admin_role:
                    user.role = brand_admin_role

            elif tenant_type == Tenant.INDIVIDUAL:
                unified_name = profile.name
                user.enterprise = None
                user.brand = None
            else:
                unified_name = name  # fallback
            user.save()
            # Build response payload
            detail_data = {
                "id": profile.id,
                "tenant_id": tenant.id,
                "industry": profile.industry,
                "timezone": profile.timezone,
                "goals": profile.goals,
                "name": unified_name,
                "tell_us_more": profile.tell_us_more, 
                "tenant_type": tenant.tenant_type,
                "created_at": profile.created_at
            }

            return Response({
                "tenant": tenant_serializer.data,
                "detail": detail_data
            }, status=status.HTTP_201_CREATED)

        # Rollback tenant if profile creation fails
        tenant.delete()
        return Response(profile_serializer.errors, status=status.HTTP_400_BAD_REQUEST)
