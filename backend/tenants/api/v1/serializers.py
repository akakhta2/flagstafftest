from rest_framework import serializers
from tenants.models import Tenant, EnterpriseTenant, BrandTenant, IndividualTenant

class TenantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tenant
        fields = ['id', 'name', 'tenant_type', 'created_at', 'timezone']


class EnterpriseTenantSerializer(serializers.ModelSerializer):
    tenant = serializers.PrimaryKeyRelatedField(queryset=Tenant.objects.all())

    class Meta:
        model = EnterpriseTenant
        fields = ['id', 'enterprise_name', 'tenant', 'industry', 'timezone', 'goals', 'tell_us_more', 'created_at']


class BrandTenantSerializer(serializers.ModelSerializer):
    tenant = serializers.PrimaryKeyRelatedField(queryset=Tenant.objects.all())
    enterprise = serializers.PrimaryKeyRelatedField(queryset=EnterpriseTenant.objects.all(), required=False, allow_null=True)

    class Meta:
        model = BrandTenant
        fields = ['id', 'tenant', 'enterprise', 'brand_name', 'industry', 'timezone', 'goals', 'tell_us_more', 'created_at']


class IndividualTenantSerializer(serializers.ModelSerializer):
    tenant = serializers.PrimaryKeyRelatedField(queryset=Tenant.objects.all())
    brand = serializers.PrimaryKeyRelatedField(queryset=BrandTenant.objects.all(), required=False, allow_null=True)

    class Meta:
        model = IndividualTenant
        fields = ['id', 'tenant', 'brand', 'industry', 'timezone', 'goals', 'tell_us_more', 'created_at']
