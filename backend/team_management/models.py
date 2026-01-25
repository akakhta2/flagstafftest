from django.db import models
from django.utils import timezone
from users.models import User
import uuid
from permissions.models import Role, Permission
from tenants.models import Tenant, EnterpriseTenant, BrandTenant, IndividualTenant
# Create your models here.

def default_expiry():
    """Return expiry 7 days from now."""
    return timezone.now() + timezone.timedelta(days=7)

class TeamInvite(models.Model):
    email = models.EmailField()
    role = models.ForeignKey(Role, on_delete=models.CASCADE)
    brand = models.ForeignKey(BrandTenant, on_delete=models.CASCADE, related_name='invites')
    invited_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_invites')
    token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    accepted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(default=default_expiry)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='team_invites', null=True, blank=True)
    def __str__(self):
        return f"Invite to {self.email} for role {self.role.name}"
    def is_valid(self):
        return not self.accepted and timezone.now() < self.expires_at
