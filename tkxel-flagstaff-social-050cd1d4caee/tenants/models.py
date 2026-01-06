from django.db import models
from django.contrib.postgres.fields import ArrayField
class Tenant(models.Model):

    ENTERPRISE = 0
    INDIVIDUAL = 1
    BRAND = 2

    TENANT_TYPE_CHOICES = [
        (ENTERPRISE, 'Enterprise'),
        (INDIVIDUAL, 'Individual'),
        (BRAND, 'Brand'),
    ]

    name = models.CharField(max_length=255, blank=True)
    tenant_type = models.IntegerField(choices=TENANT_TYPE_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)
    timezone = models.CharField(max_length=50, default='UTC')

    def __str__(self):
        return self.name


class AbstractTenant(models.Model):
    industry = models.CharField(max_length=255)
    timezone = models.CharField(max_length=50, default='UTC')
    # goal = models.TextField(blank=True, null=True)
    goals = ArrayField(
        models.CharField(max_length=255),
        blank=True,
        null=True,
        default=list,
    )
    tell_us_more = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        abstract = True

class EnterpriseTenant(AbstractTenant):
    tenant = models.OneToOneField(Tenant, on_delete=models.CASCADE, related_name='enterprise_profile')
    enterprise_name = models.CharField(max_length=255)

    def __str__(self):
        return f"Enterprise: {self.tenant.name}"


class BrandTenant(AbstractTenant):
    tenant = models.OneToOneField(Tenant, on_delete=models.CASCADE, related_name='brand_profile')
    enterprise = models.ForeignKey(EnterpriseTenant, on_delete=models.CASCADE, related_name='brands',null=True, 
        blank=True)
    brand_name = models.CharField(max_length=255)

    def __str__(self):
        return f"Brand: {self.brand_name} ({self.tenant.name})"


class IndividualTenant(AbstractTenant):
    tenant = models.OneToOneField(Tenant, on_delete=models.CASCADE, related_name='individual_profile')
    name = models.CharField(max_length=255)
    brand = models.ForeignKey(BrandTenant, on_delete=models.CASCADE, related_name='individuals',  null=True, 
        blank=True)
    enterprise = models.ForeignKey(EnterpriseTenant, on_delete=models.CASCADE, related_name='individuals',  null=True, 
        blank=True)

    def __str__(self):
        return f"Individual: {self.tenant.name} (Brand: {self.brand.brand_name})"
