from django.urls import path, include
from . import views
urlpatterns = [
    path('send-team-invites/',views.InviteUserView.as_view(), name='send_team_invites'),
    path('accept-team-invites/', views.AcceptInviteView.as_view(), name='accept_invite'),
    path('invite-options/', views.GetInviteOptionsView.as_view(), name='get_invite_options'),
    path('get-team-members/', views.GetTeamMembersView.as_view(), name='get_team_members'),
    path('toggle-status-team-member/<int:user_id>', views.ToggleUserStatusView.as_view(), name='toggle_status_team_member'),
    path('edit-profile/', views.EditUserRoleBrandView.as_view(), name='edit_user_profile'),
]