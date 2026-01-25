
# views.py
from datetime import timedelta
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from campaigns.models import TwitterPost, InstagramPost, TikTokPost, PlaygroundMedia, PostPlaygroundSession,PostPromptHistory, PostVersion, Campaign
from socialaccounts.models import Account
from asgiref.sync import async_to_sync
import re,pytz
from datetime import datetime
from .serializers import CampaignSerializer1
from ...services.llm_services import llm_service
from campaigns.models import PreviewCampaign
from tenants.models import BrandTenant
from rest_framework.decorators import action
from ...tasks import publish_scheduled_post
from ..v1.utils import get_brand_datetime
from campaigns.tasks import publish_scheduled_post
import logging
logger = logging.getLogger(__name__)
class CampaignBuilder(APIView):
    permission_classes= [IsAuthenticated]

    def post(self, request,  *args, **kwargs):

        user = request.user
        data = request.data

        start_date = data.get("start_date")
        end_date = data.get("end_date")
        brand = user.brand
        timezone_post = brand.timezone if brand and brand.timezone else "UTC"
        
 
        campaign = Campaign.objects.create(
            name=data.get("name"),
            goal=data.get("goal"),
            start_date=start_date,
            end_date=end_date,
            number_of_posts=int(data.get("number_of_posts", 1)),
            summary=data.get("summary", ""),
            created_by=user,
            brand=brand,
        )
        # This will collect all created posts info
        created_posts = []
        start = timezone.datetime.fromisoformat(data.get("start_date"))
        end = timezone.datetime.fromisoformat(data.get("end_date"))
        delta_days = (end - start).days
        interval = max(1, delta_days // max(int(data.get("number_of_posts", 1)), 1))

        platform = data.get("platform")
        account_id = data.get("account_id")
        account = Account.objects.get(id=account_id)
        campaign.account = account
        campaign.save()

        for i in range(int(data.get("number_of_posts", 1))):
            scheduled_time = start + timedelta(days=i*interval)

            session = PostPlaygroundSession.objects.create(
                user=user,
                campaign=campaign,
                scheduled_time=scheduled_time,
                account=account,
                topic=f"{campaign.name} - Post {i+1}",
                description=campaign.goal,
            )

            # --- Create initial version ---
            version = PostVersion.objects.create(
                playground=session,
                version_number="1.0",
                author=user,
                tone="neutral",
                mood="draft",
                content="",
            )
            previous_response_id = ""
            previous_post = ""
            #create the post from the promt, right now use the goal of the campaign as the prompt
            prompt_text = f"Create a {platform} post for campaign '{campaign.name}' with goal '{campaign.goal}'"
              # refactor your async LLM call
            from ...services.llm_services import llm_service
             # user_name: str,


            response,id = async_to_sync(llm_service.generate_campaigns_posts)(campaign.name, campaign.goal, campaign.summary,campaign.start_date,campaign.end_date,campaign.number_of_posts,platform)
            # title_match = re.search(r'##Title:\s*(.*)', response)
            # title = title_match.group(1).strip() if title_match else ""
            # response= re.sub(r'---|##Title:.*|##Post:', '', response).strip()
            last_version = session.post_versions.order_by("-created_at").first()
            if last_version:
                parts = last_version.version_number.split(".")
                major = int(parts[0])
                minor = int(parts[1]) if len(parts) > 1 else 0
                next_version = f"{major}.{minor + 1}"
            else:
                next_version = "1.1"
            created_posts = []
            for i, post in enumerate(response.get("posts", [])):
                title = post.get("title")
                content = post.get("content")
                scheduled_time_str = post.get("scheduled_time")
                platform_post_id = post.get("platform_post_id")

                # Convert scheduled_time to datetime object if needed
                scheduled_time = datetime.strptime(scheduled_time_str, "%Y-%m-%d").date()

                # Save version
                version.content = content
                version.title = title
                version.version_number = next_version
                version.response_id_gpt = id  # your GPT response id
                version.save()

                # Save Twitter post if account exists and platform is Twitter
                if account and platform.lower() == "twitter":
                    twitter_post = TwitterPost.objects.create(
                        account=account,
                        content=version.content,
                        status="draft",
                        scheduled_time=scheduled_time,
                        created_by=user,
                        campaign=campaign,
                        timezone = timezone_post,
                    )
                    version.published_twitter_post = twitter_post
                    version.save()

                    # Collect post details for response
                    created_posts.append({
                        "post_number": i + 1,
                        "title": title,
                        "content": twitter_post.content,
                        "scheduled_time": scheduled_time.isoformat(),
                        "platform_post_id": twitter_post.id if twitter_post else None,
                        "account": account.social_username,
                    })


        return Response({
        "detail": "Campaign and posts created successfully!",
        "campaign": {
            "id": campaign.id,
            "name": campaign.name,
            "start_date": campaign.start_date,
            "end_date": campaign.end_date,
            "total_posts": len(created_posts),
        },
        "posts": created_posts
    }, status=status.HTTP_201_CREATED)
               
class GetCampaignSuggestions(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        # Check brand association
        if not user.brand:
            logger.error("User %s is not associated with any brand.", user.id)
            return Response(
                {"detail": "User is not associated with any brand."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Fetch brand tenant
        try:
            brand_tenant = BrandTenant.objects.get(tenant=user.brand.tenant)
        except BrandTenant.DoesNotExist:
            return Response(
                {"detail": "Brand tenant not found for this user."},
                status=status.HTTP_404_NOT_FOUND
            )

        from ...services.llm_service2 import cam_suggestions
        suggestions_response = async_to_sync(
            cam_suggestions.get_campaigns_suggestion
        )(brand_tenant.brand_name, brand_tenant.industry, brand_tenant.goals or [])
        
        print("raw AI suggestions:", suggestions_response)
        logger.info("AI suggestions response for user %s: %s", user.id, suggestions_response)
        # Handle both JSON string or Python list
        import json
        suggestions = []

        if isinstance(suggestions_response, str):
            try:
                suggestions = json.loads(suggestions_response)
            except:
                suggestions = []
        elif isinstance(suggestions_response, list):
            suggestions = suggestions_response

        # Validate result
        if not suggestions or not isinstance(suggestions, list):
            suggestions = [
                "Increase summer product engagement",
                "Boost social media followers",
                "Promote new summer fashion line",
                "Increase brand awareness in teens"
            ]

        return Response({"suggestions": suggestions}, status=status.HTTP_200_OK)



class CampaignPreview(APIView):
    permission_classes = [IsAuthenticated]

    AGE_CHOICES = ["18-25","25-30","30-35","45-50","50-55","55-60"]
    GENDER_CHOICES = ["all","male","female","prefer_not_to_say"]
    def post(self, request):
        user = request.user
        goal = request.data.get("goal")
        account_id = request.data.get("account_id")

        if not goal:
            logger.error("Goal not provided in campaign preview request by user %s.", user.id)
            return Response({"error": "Goal is required"}, status=400)

        # Optional: get account
        account = None
        if account_id:
            try:
                account = Account.objects.get(id=account_id)
            except Account.DoesNotExist:
                pass
        from ...services.llm_service2 import cam_pre_suggestions
        # AI call
        prompt = f"Generate a campaign JSON based on the goal: '{goal}'. Include: name, summary, start_date, end_date, number_of_posts."
        response_text= async_to_sync(cam_pre_suggestions.campaigns_preview_suggestion)(goal)
        logger.info("AI campaign preview response for user %s: %s", user.id, response_text)
        # fallback if AI doesn't return JSON
        import json
        try:
            campaign_data = response_text
        except:
            campaign_data = {
                "name": "Generated Campaign Name",
                "summary": "Generated summary",
                "start_date": "2025-06-01",
                "end_date": "2025-06-15",
                "number_of_posts": 3,
                "target_age": "18-25",
                "target_gender": "all"

            }
        # Validate target audience against allowed choices
        if campaign_data.get("target_age") not in self.AGE_CHOICES:
            campaign_data["target_age"] = "18-25"
        if campaign_data.get("target_gender") not in self.GENDER_CHOICES:
            campaign_data["target_gender"] = "all"

        # Save as DraftCampaign
        draft = PreviewCampaign.objects.create(
            created_by=user,
            account=account,
            goal=goal,
            name=campaign_data["name"],
            summary=campaign_data["summary"],
            start_date=campaign_data["start_date"],
            end_date=campaign_data["end_date"],
            number_of_posts=campaign_data["number_of_posts"],
            target_age=campaign_data["target_age"],
            target_gender=campaign_data["target_gender"] 

        )

         # Map to frontend structure
        response_for_frontend = {
            # "draft_id": draft.id,
            "name": campaign_data["name"],
            "goal": goal,
            "summary": campaign_data["summary"],
            "targeted_audience": {
                "age": [campaign_data["target_age"]],  # you could extend to list if AI returns multiple
                "gender": [campaign_data["target_gender"]]
            },
            # "platform": platform,
            # "platform_icon": "",  # optional
            "duration": {
                "start_date": campaign_data["start_date"],
                "end_date": campaign_data["end_date"]
            },
            "post_count": campaign_data["number_of_posts"],
            # "location": campaign_data.get("location", [])
        }
        logger.info("Campaign preview response for user %s: %s", user.id, response_for_frontend)
        return Response(response_for_frontend, status=200)

def convert_from_brand_to_utc(dt, brand_timezone):
    if dt is None:
        return None
    
    # localize into brand timezone
    brand_tz = pytz.timezone(brand_timezone)

    if timezone.is_naive(dt):
        dt = brand_tz.localize(dt)
    else:
        dt = dt.astimezone(brand_tz)

    # convert to UTC
    return dt.astimezone(pytz.UTC)

from django.utils.dateparse import parse_datetime
def convert_raw_to_utc(raw_time, brand_timezone):
    dt = parse_datetime(raw_time)
    if dt is None:
        raise ValueError("Invalid datetime format")

    # localize as BRAND TIME, not UTC
    if timezone.is_naive(dt):
        dt = pytz.timezone(brand_timezone).localize(dt)

    # convert to UTC
    return dt.astimezone(pytz.UTC)

class CampaignBuilderViewSet(viewsets.ModelViewSet):
    queryset = Campaign.objects.all().order_by('-created_at')
    serializer_class = CampaignSerializer1
    permission_classes = [IsAuthenticated]


    @action(detail=True, methods=["get"], url_path="posts")
    def list_post(self, request, pk=None, *args, **kwargs):
        user = request.user

        try:
            campaign = Campaign.objects.get(id=pk, brand=user.brand)
#             campaign = Campaign.objects.get(
#     id=pk,
#     brand=request.user.brand
# )
        except Campaign.DoesNotExist:
            logger.info("Campaign %s not found for user %s.", pk, user.id)
            return Response({"error": "Campaign not found"}, status=404)
        
        # Get all Twitter posts for this campaign
        twitter_posts = TwitterPost.objects.filter(
            campaign=campaign
        ).order_by("scheduled_time")


        post_list = []
        for post in twitter_posts:
            no_of_attachments=0
            if hasattr(post, "version") and post.version and post.version.playground:
                session_id = post.version.playground.id
                playground = PostPlaygroundSession.objects.get(id=session_id)
                no_of_attachments = PlaygroundMedia.objects.filter(playground=playground).count()


            post_list.append({
                "post_id": post.id,
                "platform": "twitter",
                "account": post.account.social_username if post.account else None,
                "content": post.content,
                # "scheduled_time": post.scheduled_time if post.scheduled_time else None,
                    "scheduled_time": post.celery_scheduled_time if post.celery_scheduled_time else post.scheduled_time,
                "status": post.status,
                "playground_session_id": session_id,
                "attachments_count": no_of_attachments,
            })

        import ast

        def to_string_list(field):
            """Ensure the field is always a list of strings"""
            if isinstance(field, str):
                try:
                    value = ast.literal_eval(field)
                    if isinstance(value, list):
                        return [str(v) for v in value]
                    return [str(value)]
                except:
                    return [field]
            elif isinstance(field, list):
                return [str(v) for v in field]
            return [str(field)]

        response_data = {
            "campaign_id": campaign.id,
            "campaign_name": campaign.name,
            "total_posts": campaign.post_count,
            "start_date": campaign.start_date,
            "end_date": campaign.end_date,
            "campaign_goal": campaign.goal,
            "campaign_status": campaign.status,
            "campaign_comment": campaign.comment,
            "target_audience": {
                "age": to_string_list(campaign.target_age),
                "gender": to_string_list(campaign.target_gender),
            },
            "posts": post_list
        }

        return Response(response_data, status=200)

        


    # def create(self, request, *args, **kwargs):
    #     user = request.user
    #     preview_id = request.data.get("preview_id")
    #     account_id = request.data.get("account_id")
    #     brand = user.brand
    #     timezone_post = brand.timezone if brand and brand.timezone else "UTC"
    #     if account_id:
    #         try:
    #             account = Account.objects.get(id=account_id)
    #         except Account.DoesNotExist:
    #             Response({"error": "Account not found"}, status=400)

    #     try:
    #         preview = PreviewCampaign.objects.get(id=preview_id, created_by=user)
    #     except PreviewCampaign.DoesNotExist:
    #         return Response({"error": "Preview campaign not found"}, status=400)
        

    #     #Create the actual post
    #     campaign = Campaign.objects.create(
    #                 created_by=user,
    #     brand=user.brand,
    #     account=account,
    #     name=preview.name,
    #     goal=preview.goal,
    #     summary=preview.summary,
    #     start_date=preview.start_date,
    #     end_date=preview.end_date,
    #     number_of_posts=preview.number_of_posts,
    #     target_age=preview.target_age,
    #     target_gender=preview.target_gender,
    #     status="draft",
    #     )
    #     # Generate posts
    #     created_posts = self.generate_posts(
    #         campaign,
    #         user,   
    #         platform="twitter",   # or get from draft later
    #         account=account,
    #         data={"number_of_posts": preview.number_of_posts},

    #     )
    #     return Response({
    #     "detail": "Campaign created!",
    #     "campaign": {
    #         "id": campaign.id,
    #         "name": campaign.name,
    #         "start_date": campaign.start_date,
    #         "end_date": campaign.end_date,
    #         "total_posts": len(created_posts),
    #     },
    #     "posts": created_posts
    # }, status=201)
    def create(self, request, *args, **kwargs):
        user = request.user
        data = request.data

        account_id = data.get("account_id")  # frontend MUST send this now

        # Optional brand timezone
        brand = user.brand
        timezone_post = brand.timezone if brand and brand.timezone else "UTC"

        # Validate account
        if account_id:
            try:
                account = Account.objects.get(id=account_id)
            except Account.DoesNotExist:
                return Response({"error": "Account not found"}, status=400)
        else:
            logger.error("account_id not provided in campaign creation request by user %s.", user.id)
            return Response({"error": "account_id is required"}, status=400)

        # Extract values from frontend JSON
        name = data.get("name")
        goal = data.get("goal")
        summary = data.get("summary")
        start_date = data.get("start_date")
        end_date = data.get("end_date")
        post_count = int(data.get("post_count", 1))

        target_age = None
        target_gender = None

        targeted = data.get("targeted_audience")
        if targeted:
            target_age = targeted.get("age", [])
            target_gender = targeted.get("gender", [])

        # Create campaign
        campaign = Campaign.objects.create(
            created_by=user,
            brand=user.brand,
            account=account,
            name=name,
            goal=goal,
            summary=summary,
            start_date=start_date,
            end_date=end_date,
            number_of_posts=post_count,
            target_age=target_age,
            target_gender=target_gender,
            status="draft",
        )

        # Generate posts from AI
        created_posts = self.generate_posts(
            campaign=campaign,
            user=user,
            platform="twitter",
            account=account,
            data={"number_of_posts": post_count},
        )

        

        return Response({
            "detail": "Campaign created!",
            "campaign": {
                "id": campaign.id,
                "name": campaign.name,
                # "start_date": campaign.start_date,
                # "end_date": campaign.end_date,
                # "total_posts": len(created_posts),
            },
            # "posts": created_posts
        }, status=201)

            
    # def generate_posts(self, campaign, user, platform, account, data):
    #     """Generate posts and return list for response"""
    #     created_posts = []

    #     number_of_posts = int(data.get("number_of_posts", 1))
    #     number_of_posts = 3
    #     start = timezone.datetime.fromisoformat(str(campaign.start_date))
    #     end = timezone.datetime.fromisoformat(str(campaign.end_date))
    #     delta_days = (end - start).days
    #     interval = max(1, delta_days // max(number_of_posts, 1))
        
    #     for i in range(number_of_posts):
    #         scheduled_time = start + timedelta(days=i*interval)
    #         testing_time = timezone.now() + timedelta(minutes=1)
    #         session = PostPlaygroundSession.objects.create(
    #             user=user,
    #             campaign=campaign,
    #             scheduled_time=scheduled_time,
    #             account=account,
    #             topic=f"{campaign.name} - Post {i+1}",
    #             description=campaign.goal,
    #         )

    #         version = PostVersion.objects.create(
    #             playground=session,
    #             version_number="1.0",
    #             author=user,
    #             tone="neutral",
    #             mood="draft",
    #             content="",
    #         )

    #         # LLM call
    #         prompt_text = f"Create a {platform} post for campaign '{campaign.name}' with goal '{campaign.goal}'"
    #         from ...services.llm_services import llm_service
    #         response, response_id = async_to_sync(llm_service.generate_response)(prompt_text, "", "")

    #         title_match = re.search(r'##Title:\s*(.*)', response)
    #         title = title_match.group(1).strip() if title_match else ""
    #         response = re.sub(r'---|##Title:.*|##Post:', '', response).strip()

    #         last_version = session.post_versions.order_by("-created_at").first()
    #         if last_version:
    #             parts = last_version.version_number.split(".")
    #             major = int(parts[0])
    #             minor = int(parts[1]) if len(parts) > 1 else 0
    #             next_version = f"{major}.{minor + 1}"
    #         else:
    #             next_version = "1.1"

    #         version.content = response
    #         version.title = title
    #         version.version_number = next_version
    #         version.response_id_gpt = response_id
    #         version.save()

    #         # Create platform-specific post
    #         if account and platform.lower() == "twitter":
    #             twitter_post = TwitterPost.objects.create(
    #                 account=account,
    #                 content=version.content,
    #                 status="draft",
    #                 scheduled_time=testing_time,
    #                 created_by=user,
    #                 campaign=campaign,
    #                 time_zone = campaign.brand.timezone
    #             )
    #             version.published_twitter_post = twitter_post
    #             version.save()

    #             brand_timezone = campaign.brand.timezone if campaign.brand else "UTC"
    #             tz = pytz.timezone(brand_timezone)

    #             if timezone.is_naive(scheduled_time):
    #                 scheduled_local = tz.localize(scheduled_time)
    #             else:
    #                 scheduled_local = scheduled_time

    #             scheduled_utc = scheduled_local.astimezone(pytz.UTC)
    #             twitter_post.scheduled_time = scheduled_utc
    #             twitter_post.save()
                
    #             publish_scheduled_post.apply_async(args=[twitter_post.id], eta=testing_time)
    #             # Add to response
    #             created_posts.append({
    #                 "post_number": i + 1,
    #                 "title": title,
    #                 "content": twitter_post.content,
    #                 "scheduled_time": scheduled_time.isoformat(),
    #                 "platform_post_id": twitter_post.id,
    #                 "account": account.social_username,
    #             })

    #     return created_posts

    def generate_posts(self, campaign, user, platform, account, data):
        created_posts = []

        number_of_posts = int(data.get("number_of_posts", 1))
        number_of_posts = 3  # For testing

        # === AI prompt now requests schedule times ===
        prompt = f"""
    You are generating {number_of_posts} Twitter posts for this campaign.

    Campaign name: {campaign.name}
    Goal: {campaign.goal}

    For EACH post, choose a good posting time based on optimal Twitter engagement hours.

    Return EXACTLY this JSON:
    {{
    "posts": [
    {{"title": "...", "content": "...", "scheduled_time": "2025-11-24T07:45:00Z"}},
    ...
    ]
    }}
        """
        

        from ...services.llm_service2 import cam_post_builder
        model_response,response_id = async_to_sync(cam_post_builder.generate_campaigns_posts)(campaign.name, campaign.goal, campaign.summary,campaign.start_date,campaign.end_date,campaign.number_of_posts,platform)

        # Parse JSON
        import json
        obj = model_response
        posts_array = obj.get("posts", [])
       
        
        for index, post_data in enumerate(posts_array):
            title = post_data.get("title", "")
            content = post_data.get("content", "")
            scheduled_time_raw = post_data.get("scheduled_time")
            # print("raw schedule time", sc)
            # Convert AI timestamp to Django datetime
            from django.utils.dateparse import parse_datetime
            scheduled_time = parse_datetime(scheduled_time_raw)

            if scheduled_time is None:
                # fallback if AI returns bad format
                scheduled_time = timezone.now() + timedelta(minutes=index)

            # Convert to brand timezone and UTC
            brand_local_time, scheduled_utc = get_brand_datetime(
                scheduled_time, brand_timezone=campaign.brand.timezone if campaign.brand else "UTC"
            )
            # server_time = scheduled_time_raw
            # if scheduled_time_raw:
            #     from django.utils.dateparse import parse_datetime
            #     dt = parse_datetime(scheduled_time_raw)

            #     if dt is None:
            #         return Response({"detail": "Invalid datetime format."}, status=400)

            #     server_time = get_brand_datetime(
            #         dt, 
            #         brand_timezone=campaign.brand.timezone if campaign.brand.timezone and campaign.brand.timezone else "UTC"
            #     )[1]

            dt = parse_datetime(scheduled_time_raw)
            if dt is None:
                logger.error("Invalid datetime format from AI for campaign %s post %s", campaign.id, index + 1)
                return  Response({"detail": "Invalid datetime format."}, status=400)
            
            brand_tz = campaign.brand.timezone if campaign.brand else "UTC"
            scheduled_utc1 = convert_from_brand_to_utc(dt, brand_tz)
            scheduled_time_2 = convert_raw_to_utc(scheduled_time_raw, brand_tz)
            # Save Playground session
            session = PostPlaygroundSession.objects.create(
                user=user,
                campaign=campaign,
                scheduled_time=scheduled_utc,
                account=account,
                topic=title,
                description=campaign.goal,
            )

            version = PostVersion.objects.create(
                playground=session,
                version_number="1.0",
                author=user,
                tone="neutral",
                mood="draft",
                content=content,
                title=title,
                response_id_gpt=response_id
            )

            PostPromptHistory.objects.create(
            playground=session,
            prompt=campaign.goal,            # 👍 what was sent into AI
            response=content,              # 👍 AI output
            model_used="gpt-campaign",     # optional custom name
            temperature=0.7,
            tokens_used=250,               # real or mock token count
            version=version                # tracks link to post version
            )

            # Create Twitter post DB object
            twitter_post = TwitterPost.objects.create(
                account=account,
                content=content,
                status="draft",
                scheduled_time=scheduled_time_2,
                created_by=user,
                campaign=campaign,
                time_zone=campaign.brand.timezone
            )

            version.published_twitter_post = twitter_post
            version.save()

            # Schedule Celery using AI time
            
            # publish_scheduled_post.apply_async(args=[twitter_post.id], eta=scheduled_time_2)
            campaign.post_count += 1
            campaign.save()
            logger.info("Scheduled Twitter post %s for campaign %s at %s (brand local: %s)", twitter_post.id, campaign.id, scheduled_utc, brand_local_time)
            # created_posts.append({
            #     "post_number": index + 1,
            #     "title": title,
            #     "content": content,
            #     "scheduled_time": scheduled_time.isoformat(),
            #     "platform_post_id": twitter_post.id,
            #     "account": account.social_username,
            # })

        return created_posts
    

class CreateNewPostCampaign(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, version_id):
        user = request.user
        campaign_id = request.data.get("campaign_id")
        account_id = request.data.get("account_id")
        schduled_time = request.data.get("scheduled_time")
        if schduled_time:
            date_only = schduled_time.split("T")[0]
        try:
            version = PostVersion.objects.get(id=version_id, playground__user=request.user)
        except PostVersion.DoesNotExist:
            logger.info("Version %s not found for user %s", version_id, request.user.id)
            return Response({"detail": "Version not found."}, status=404)

        
        if not account_id:
            return Response({"detail": "account_id is required."}, status=400)

        try:
            account = Account.objects.get(id=account_id, tenant = request.user.tenant, social_platform="twitter")
        except Account.DoesNotExist:
            return Response({"detail": "Twitter account not found."}, status=404)
        
        try:
            campaign = Campaign.objects.get(id=campaign_id)
        except Campaign.DoesNotExist:
            return Response({"error": "Campaign not found"}, status=404)

        tweet_text = request.data.get("tweet_text")
        if not tweet_text:
            version_prompt = version.prompts.order_by("-created_at").first()
            if version_prompt and version_prompt.response:
                tweet_text =version.content
            else:
                tweet_text = "Default tweet content"

        user_role = request.user.role.name if request.user.role else "team_member"
        server_time = timezone.now()
        if schduled_time:
            server_time = schduled_time
        media_files = version.media_files.all()
        print(media_files)
      
        twitter_post = TwitterPost.objects.create(
            account_id=account.id,
            content=tweet_text,
            status="draft",
            scheduled_time=server_time if schduled_time else timezone.now(),
            created_by=request.user,
            campaign=campaign

        )
        if schduled_time:
            from django.utils.dateparse import parse_datetime
            dt = parse_datetime(schduled_time)

            if dt is None:
                return Response({"detail": "Invalid datetime format."}, status=400)

            server_time = get_brand_datetime(
                dt, 
                brand_timezone=twitter_post.campaign.brand.timezone if twitter_post.campaign and twitter_post.campaign.brand else "UTC"
            )[1]
            twitter_post.scheduled_time = server_time
            twitter_post.celery_scheduled_time = schduled_time
            twitter_post.post.save()
            if twitter_post.campaign:
                first_post = TwitterPost.objects.filter(campaign=twitter_post.campaign).order_by("scheduled_time").first()
                if first_post.id == twitter_post.id:
                    twitter_post.campaign.start_date = date_only
                    twitter_post.campaign.save()
        campaign.post_count = campaign.post_count + 1
        twitter_post.media_files.set(media_files)
        version.published_twitter_post = twitter_post
        version.save()
        logger.info("Team member submitted post for review: version_id=%s, account_id=%s", version_id, account_id)
        return Response(
            {
                "message": "Post added in the campiagn",
                "version_id": version.id,
                "version_number": version.version_number,
                "status": "in review",
            },

            status=201,
        )

class UpdateCampaignPost(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, post_id):
        user = request.user
        scheduled_time = request.data.get("scheduled_time")
        if scheduled_time:
            date_only = scheduled_time.split("T")[0] 
        print("updated date from frontend", date_only)
        try:
            twitter_post = TwitterPost.objects.get(id=post_id)
        except TwitterPost.DoesNotExist:
            logger.info("Twitter post %s not found for user %s", post_id, request.user.id)
            return Response({"detail": "Twitter post not found."}, status=404)
        
        #edit the content of the post
        new_content = request.data.get("content")
        server_time = scheduled_time
        # if new_content == twitter_post.content:
        #     return Response({"detail": "New content must be different from the current content."}, status=400)
        
        if new_content:
            twitter_post.content = new_content
        # if schedule_time:
        #     # server_time = get_brand_datetime(schedule_time, brand_timezone=twitter_post.campaign.brand.timezone if twitter_post.campaign and twitter_post.campaign.brand else "UTC")[1]
        #     twitter_post.scheduled_time = schedule_time
        if scheduled_time:
            from django.utils.dateparse import parse_datetime
            dt = parse_datetime(scheduled_time)

            if dt is None:
                return Response({"detail": "Invalid datetime format."}, status=400)

            server_time = get_brand_datetime(
                dt, 
                brand_timezone=twitter_post.campaign.brand.timezone if twitter_post.campaign and twitter_post.campaign.brand else "UTC"
            )[1]
            # twitter_post.scheduled_time = scheduled_time
            twitter_post.celery_scheduled_time = scheduled_time
            twitter_post.scheduled_time = server_time
            twitter_post.save()
            logger.inof("Time sent from frontend", scheduled_time)
            logger.info("Updated scheduled time for Twitter post %s to %s", twitter_post.id, server_time)
            if twitter_post.campaign:
                first_post = TwitterPost.objects.filter(campaign=twitter_post.campaign).order_by("scheduled_time").first()
                if first_post.id == twitter_post.id:
                    twitter_post.campaign.start_date = date_only
                    twitter_post.campaign.save()

        
        twitter_post.save()
        if twitter_post.campaign.status in ["scheduled", "progress"]:
            publish_scheduled_post.apply_async(args=[twitter_post.id], eta=twitter_post.scheduled_time)
            logger.info("Rescheduled Twitter post %s for campaign %s at %s", twitter_post.id, twitter_post.campaign.id, twitter_post.scheduled_time)
        # publish_scheduled_post.apply_async(args=[twitter_post.id], eta=server_time)
        # twitter_post.save()
        return Response(
            {
                "message": "Post updated successfully.",
                "post_id": twitter_post.id,
                "status": twitter_post.status,
            }
        )



class ScheduleCampaignPost(APIView):

    def put(self, request, post_id):
        user = request.user
        scheduled_time = request.data.get("scheduled_time")
        try:
            twitter_post = TwitterPost.objects.get(id=post_id)
        except TwitterPost.DoesNotExist:
            return Response({"detail": "Twitter post not found."}, status=404)
        
        server_time = scheduled_time
        # if schedule_time:
        #     server_time = get_brand_datetime(schedule_time, brand_timezone=twitter_post.campaign.brand.timezone if twitter_post.campaign and twitter_post.campaign.brand else "UTC")[1]
        if scheduled_time:
            from django.utils.dateparse import parse_datetime
            dt = parse_datetime(scheduled_time)

            if dt is None:
                return Response({"detail": "Invalid datetime format."}, status=400)

            server_time = get_brand_datetime(
                dt, 
                brand_timezone=twitter_post.campaign.brand.timezone if twitter_post.campaign and twitter_post.campaign.brand else "UTC"
            )[1]
        twitter_post.scheduled_time = server_time
        twitter_post.celery_scheduled_time = server_time
        twitter_post.save()
        publish_scheduled_post.apply_async(args=[twitter_post.id], eta=twitter_post.scheduled_time)
        
        twitter_post.save()
        return Response(
            {
                "message": "Post scheduled successfully.",
                "post_id": twitter_post.id,
                "scheduled_time": twitter_post.scheduled_time,
            }
        )


class RunCampaign(APIView):
    permission_classes= [IsAuthenticated]

    def post(self, request, campaign_id):
        user = request.user
        try:
            campaign = Campaign.objects.get(id=campaign_id, created_by=user)
        except Campaign.DoesNotExist:
            return Response({"error": "Campaign not found"}, status=404)
        
        posts = TwitterPost.objects.filter(campaign=campaign)
        if not posts.exists():
            logger.info("No posts found in campaign %s for user %s", campaign_id, user.id)
            return Response({"error": "No posts found in this campaign"}, status=400)
        
        
        user_role = request.user.role.name if request.user.role else "team_member"
        if user_role == "team_member":
           campaign.status = "review"
           campaign.save()
           return Response({
               "detail":" Campaign is under review by admin.",
               "campaign":{
                "id": campaign.id,
                "name": campaign.name,
                "status": campaign.status,
               }
           }, status=200)
        #schedule all posts
        for post in posts:
            publish_scheduled_post.apply_async(args=[post.id], eta=post.scheduled_time)
            logger.info("Scheduled Twitter post %s for campaign %s at %s", post.id, campaign.id, post.scheduled_time)
        campaign.status = "scheduled"
        campaign.save() 
        return Response({
            "detail": "Campaign is now active!",
            "campaign": {
                "id": campaign.id,
                "name": campaign.name,
                "status": campaign.status,
            }
        }, status=200)
    

class PauseCampaign(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, campaign_id):
        user = request.user
        try:
            campaign = Campaign.objects.get(id=campaign_id, created_by=user)
        except Campaign.DoesNotExist:
            return Response({"error": "Campaign not found"}, status=404)

        # If paused → unpause
        if campaign.status == "paused":
            any_posted = campaign.twitter_posts.filter(status="posted").exists()
            if any_posted:
                campaign.status = "progress"
            else:
                campaign.status = "scheduled"
            return Response({
                "detail": "Campaign unpaused.",
                "campaign": {
                    "id": campaign.id,
                    "name": campaign.name,
                    "status": campaign.status,
                }
            }, status=200)

        # If not paused → pause
        campaign.status = "paused"
        campaign.save()
        logger.info("Campaign %s paused by user %s", campaign.id, user.id)
        return Response({
            "detail": "Campaign paused.",
            "campaign": {
                "id": campaign.id,
                "name": campaign.name,
                "status": campaign.status,
            }
        }, status=200)

    

class ApproveCampaign(APIView):
    permission_classes=[IsAuthenticated]

    def post(self, request, campaign_id):
        user = request.user
        try:
            campaign = Campaign.objects.get(id=campaign_id)
        except Campaign.DoesNotExist:
            return Response({"error": "Campaign not found"}, status=404)
        
        posts = TwitterPost.objects.filter(campaign=campaign)
        if not posts.exists():
            return Response({"error": "No posts found in this campaign"}, status=400)
        
        #schedule all posts
        for post in posts:
            publish_scheduled_post.apply_async(args=[post.id], eta=post.celery_scheduled_time)
            logger.info("Scheduled Twitter post %s for campaign %s at %s", post.id, campaign.id, post.scheduled_time)
        campaign.status = "progress"
        campaign.save() 
      
        return Response({
            "detail": "Campaign approved and is now active!",
            "campaign": {
                "id": campaign.id,
                "name": campaign.name,
                "status": campaign.status,
            }
        }, status=200)
    
class ReviseCampaign(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, campaign_id):
        user = request.user
        comment = request.data.get("comment", "")
        try:
            campaign = Campaign.objects.get(id=campaign_id)
        except Campaign.DoesNotExist:
            return Response({"error": "Campaign not found"}, status=404)
        campaign.comment = comment
        campaign.comment_count += 1
        campaign.status = "revision"
        campaign.commented_by = user
        campaign.save()
        logger.info("Campaign %s sent back for revision by user %s", campaign.id, user.id)
        return Response({
            "detail": "Campaign sent back for revision.",
            "campaign": {
                "id": campaign.id,
                "name": campaign.name,
                "status": campaign.status,
            }
        }, status=200)
    

class RejectCampaign(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, campaign_id):
        user = request.user
        reason = request.data.get("reason", "")
        try:
            campaign = Campaign.objects.get(id=campaign_id)
        except Campaign.DoesNotExist:
            return Response({"error": "Campaign not found"}, status=404)
        campaign.reject_reason = reason
        campaign.status = "rejected"
        campaign.reject_by = user
        campaign.save()
        logger.inof("Campaign %s rejected by user %s", campaign.id, user.id)
        return Response({
            "detail": "Campaign has been rejected.",
            "campaign": {
                "id": campaign.id,
                "name": campaign.name,
                "status": campaign.status,
            }
        }, status=200)









