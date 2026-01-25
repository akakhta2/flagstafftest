from django.urls import path
from .views import GetAllTwitterPostsView, GetTwitterPostAnalytics, StartEmptyPlaygroundSessionAPI, UpdatePostPlagroundSessionAPI, AddPromptToPlayground, GetPlaygroundPromptsAPI, GetPlaygroundMediaAPI, PublishVersionToTwitter, ApproveTwitterPost, UpdateAIVersion, SaveDraft, GetVersionHistory, GetSuggestions, RevisePost, GetFullPlaygroundDetailsAPI
urlpatterns = [
    path('get-all-twitter-posts/',GetAllTwitterPostsView.as_view(), name='get_all_posts'),
    path('get-twitter-post-analytics/', GetTwitterPostAnalytics.as_view(), name="get_twitter_posts"),
    path('playground/session/create/', StartEmptyPlaygroundSessionAPI.as_view(), name="create_playground_session"),
    path('playground/session/<id>/update/',UpdatePostPlagroundSessionAPI.as_view(), name="update_playground_session"),
    path('playground/session/<id>/prompt/', AddPromptToPlayground.as_view(), name="add_prompt_to_playground"),
    path('playground/session/<id>/prompts/', GetPlaygroundPromptsAPI.as_view(), name="get_playground_prompts"),
    path('playground/version/<int:version_id>/publish/twitter/', PublishVersionToTwitter.as_view(), name="publish_version_to_twitter"),
    path('playground/twitter-post/<int:post_id>/process/', ApproveTwitterPost.as_view(), name="approve_twitter_post"),
    path('playground/<int:session_id>/version/<int:version_id>/update/', UpdateAIVersion.as_view(), name="update_ai_version"),
    path('playground/<int:session_id>/version/<int:version_id>/draft/', SaveDraft.as_view(), name="save_draft"),
    path('playground/session/<int:session_id>/version-history/', GetVersionHistory.as_view(), name="get_version_history"),
    path('playground/twitter-post/suggestions/', GetSuggestions.as_view(), name="get_suggestions"),
    path('revise-twitter-post/<int:post_id>/', RevisePost.as_view(), name="revise_twitter_post"),
    path('playground/session/<int:session_id>/tweet/<int:tweet_id>/details/', GetFullPlaygroundDetailsAPI.as_view(), name="get_full_playground_details"),
    # path('playground/session/<id>/media/',)
    # path('create-post/', CreatePost.as_view(), name="create_post"),
    # path('post-twitter/', TwitterPost.as_view(), name="upload_twitter_post"),
]   