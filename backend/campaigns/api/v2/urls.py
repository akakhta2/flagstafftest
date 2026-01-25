from rest_framework.routers import DefaultRouter
from .viewsets import CampaignViewSet
from django.urls import path, include
from .views import CampaignBuilder, CampaignPreview, GetCampaignSuggestions, UpdateCampaignPost, CreateNewPostCampaign, ScheduleCampaignPost, RunCampaign, ApproveCampaign, RejectCampaign, ReviseCampaign
from .views import CampaignBuilderViewSet
router = DefaultRouter()
# router.register(r'viewsets', CampaignViewSet, basename='campaigns')
# from .viewsets1 import CampaignViewSet

router.register(r'viewsets', CampaignViewSet, basename='campaigns')
router.register(r'viewsets2', CampaignBuilderViewSet, basename='campaigns-builder')
urlpatterns = [
    path('builder/', CampaignBuilder.as_view(), name='campaign_builder'),
    path('preview/', CampaignPreview.as_view(), name='campaign_preview'),
    path('suggestions/', GetCampaignSuggestions.as_view(), name='campaign_suggestions'),
    path('update-campaign-post/<int:post_id>/', UpdateCampaignPost.as_view(), name='update_campaign_post'),
    path('add-post-campaign/version/<int:version_id>/', CreateNewPostCampaign.as_view(), name='create_new_post_campaign'),
    path('schedule-campaign-post/<int:post_id>/', ScheduleCampaignPost.as_view(), name='schedule_campaign_post'),
    path('run-campaign/<int:campaign_id>/', RunCampaign.as_view(), name='run_campaign'),
    path('approve-campaign/<int:campaign_id>/', ApproveCampaign.as_view(), name='approve_campaign'),
    path('reject-campaign/<int:campaign_id>/', RejectCampaign.as_view(), name='reject_campaign'),
    path('revise-campaign/<int:campaign_id>/', ReviseCampaign.as_view(), name='revise_campaign'),
    
    path('', include(router.urls)),
]