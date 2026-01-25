from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from campaigns.models import Campaign
from campaigns.api.v2.serializers import CampaignSerializer

class CampaignViewSet(viewsets.ModelViewSet):
    queryset = Campaign.objects.all().order_by('-created_at')
    permission_classes = [IsAuthenticated]
    serializer_class = CampaignSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role.name !="brand_admin":
            qs = Campaign.objects.filter(created_by=user.id).order_by('-created_at')
        else:
            qs = Campaign.objects.filter(brand=user.brand).order_by('-created_at')
   
        status_param = self.request.query_params.getlist('status')
        account_id = self.request.query_params.get('account_id')
        if account_id:
            qs = qs.filter(account__id=account_id)
        if status_param:
            qs = qs.filter(status__in=status_param)

        
        return qs
    
   
    
