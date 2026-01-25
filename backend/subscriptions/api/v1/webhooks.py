import stripe
import logging
import json
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
# from django.utils import timezone
from subscriptions.models import SubscriptionPlan, PaymentHistory, UserActivePlan
from users.models import User
# from datetime import timezone as dt_timezone
#from datetime import datetime, timezone 
from django.utils import timezone
from datetime import datetime
from datetime import timedelta

stripe.api_key = settings.STRIPE_TEST_SECRET_KEY
logger = logging.getLogger(__name__)


@csrf_exempt
def stripe_webhook(request):
    payload = request.body
    sig_header = request.META.get("HTTP_STRIPE_SIGNATURE")
    event = None

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
        print(f"✅ Webhook received: {event['type']}")
    except ValueError:
        logger.error("❌ Invalid payload")
        return JsonResponse({"status": "invalid payload"}, status=400)
    except stripe.error.SignatureVerificationError:
        logger.error("❌ Invalid signature")
        return JsonResponse({"status": "invalid signature"}, status=400)

    event_type = event["type"]

    if event_type == "invoice.payment_succeeded":
        handle_invoice_payment_succeeded(event["data"]["object"])

    elif event_type == "invoice.payment_failed":
        handle_invoice_payment_failed(event["data"]["object"])

    elif event_type == "customer.subscription.created":
        handle_subscription_created(event["data"]["object"])

    elif event_type == "customer.subscription.updated":
        handle_subscription_updated(event["data"]["object"])

    elif event_type == "customer.subscription.deleted":
        handle_subscription_cancelled(event["data"]["object"])

    else:
        print(f"ℹ️ Unhandled event type: {event_type}")

    return JsonResponse({"status": "success"}, status=200)



def handle_invoice_payment_succeeded(invoice):
    """Only log payment + create PaymentHistory (don’t activate plan)."""
    customer_id = invoice["customer"]
    lines = invoice.get("lines", {}).get("data", [])
    if lines:
        subscription_id = (
            lines[0]
            .get("parent", {})
            .get("subscription_item_details", {})
            .get("subscription")
        )
    else:
        subscription_id = None
    
    amount_paid = invoice["amount_paid"] / 100

    # print("🔍 Full invoice object:", json.dumps(invoice, indent=2))
    # print(f"💳 Payment succeeded for customer {customer_id}, amount: {amount_paid}")

    try:
        user = User.objects.get(stripe_customer_id=customer_id)
        print(f"🔗 User found: {user.email}")
    except User.DoesNotExist:
        logger.error(f"❌ No user found for customer {customer_id}")
        return

    # If invoice has subscription, link to plan
    plan = None
    if subscription_id:
       
        subscription = stripe.Subscription.retrieve(subscription_id)
        price_id = subscription["items"]["data"][0]["price"]["id"]
        plan, plan_type = _get_plan_from_price(price_id)
        
    else:
        print("ℹ️ Invoice has no subscription attached.")
        return
    PaymentHistory.objects.create(
        user=user,
        subsciption_plan=plan,
        payment_amount=amount_paid,
        payment_status="succeeded",
    )
    print(f"📝 PaymentHistory created for {user.email}")


def handle_invoice_payment_failed(invoice):
    customer_id = invoice["customer"]
    logger.warning(f"⚠️ Payment failed for customer {customer_id}")

    try:
        user = User.objects.get(stripe_customer_id=customer_id)
        print(f"🔗 Found user {user.email}, consider sending email alert.")
    except User.DoesNotExist:
        logger.error(f"❌ No user found for customer {customer_id}")


def handle_subscription_created(subscription):
    """When subscription is first created (before/after first invoice)."""
    customer_id = subscription["customer"]
    print(f"🆕 Subscription created for customer {customer_id}")

    try:
        user = User.objects.get(stripe_customer_id=customer_id)
    except User.DoesNotExist:
        logger.error(f"❌ No user found for customer {customer_id}")
        return

    price_id= subscription["items"]["data"][0]["price"]["id"]
    plan, plan_type = _get_plan_from_price(price_id)
    if not plan:
        return

    current_period_end_ts = subscription.get("current_period_end")
    if not current_period_end_ts:
        full_subscription = stripe.Subscription.retrieve(subscription["id"])
        current_period_end_ts = full_subscription.get("current_period_end")

    current_period_end = None
    if current_period_end_ts:
        dt = datetime.fromtimestamp(current_period_end_ts)
        current_period_end = timezone.make_aware(dt, timezone=timezone.utc)
    # ✅ Fallback: if Stripe didn't send current_period_end
    if not current_period_end:
        if plan_type == "yearly":
            current_period_end = timezone.now() + timedelta(days=365)
        else:  # assume monthly
            current_period_end = timezone.now() + timedelta(days=30)

    UserActivePlan.objects.update_or_create(
        user=user,
        defaults={
            "subscription_plan": plan,
            "plan_type": plan_type,
            "remaining_brands_count": plan.brands_count,
            "remaining_users_count": plan.users_count,
            "remaining_social_accounts_count": plan.social_accounts_count,
            "remaining_ai_content_credit": plan.ai_content_credit,
            "remaining_posts_per_month": plan.posts_per_month,
            "remaining_drafts_per_post": plan.drafts_per_post,
            "remaining_campaigns_count": plan.compaigns_count,
            "remaining_posts_per_campaign": plan.posts_per_compaign,
            "remaining_trend_updates_per_day": plan.trend_updates_per_day,
            "start_date": timezone.now(),
            "end_date": current_period_end,
        },
    )
    print(f"✅ Active plan created for {user.email} until {current_period_end}")


def handle_subscription_updated(subscription):
    """Source of truth for activating/renewing user plans."""
    customer_id = subscription["customer"]

    try:
        user = User.objects.get(stripe_customer_id=customer_id)
    except User.DoesNotExist:
        logger.error(f"❌ No user found for customer {customer_id}")
        return

    price_id = subscription["items"]["data"][0]["price"]["id"]
    plan, plan_type = _get_plan_from_price(price_id)
    if not plan:
        return

    current_period_end_ts = subscription.get("current_period_end")
    if not current_period_end_ts:
        full_subscription = stripe.Subscription.retrieve(subscription["id"])
        current_period_end_ts = full_subscription.get("current_period_end")

    current_period_end = None
    if current_period_end_ts:
        dt = datetime.fromtimestamp(current_period_end_ts)
        current_period_end = timezone.make_aware(dt, timezone=timezone.utc)

    
    # ✅ Fallback: if Stripe didn't send current_period_end
    if not current_period_end:
        if plan_type == "yearly":
            current_period_end = timezone.now() + timedelta(days=365)
        else:  # assume monthly
            current_period_end = timezone.now() + timedelta(days=30)

    UserActivePlan.objects.update_or_create(
        user=user,
        defaults={
            "remaining_brands_count": plan.brands_count,
            "remaining_users_count": plan.users_count,
            "remaining_social_accounts_count": plan.social_accounts_count,
            "remaining_ai_content_credit": plan.ai_content_credit,
            "remaining_posts_per_month": plan.posts_per_month,
            "remaining_drafts_per_post": plan.drafts_per_post,
            "remaining_campaigns_count": plan.compaigns_count,
            "remaining_posts_per_campaign": plan.posts_per_compaign,
            "remaining_trend_updates_per_day": plan.trend_updates_per_day,
            "start_date": timezone.now(),
            "end_date": current_period_end,
        },
    )
    # print(f"✅ Active plan updated for {user.email} until {current_period_end}")


def handle_subscription_cancelled(subscription):
    customer_id = subscription["customer"]
    

    try:
        user = User.objects.get(stripe_customer_id=customer_id)
        UserActivePlan.objects.filter(user=user).delete()
       
    except User.DoesNotExist:
        logger.error(f"❌ No user found for customer {customer_id}")


def _get_plan_from_price(price_id):
    """Resolve Stripe price_id to SubscriptionPlan object."""
    try:
        plan =SubscriptionPlan.objects.get(stripe_price_id_monthly=price_id)
        return plan, "monthly"
    except SubscriptionPlan.DoesNotExist:
        try:
            plan = SubscriptionPlan.objects.get(stripe_price_id_yearly=price_id)
            return plan, "yearly"
        except SubscriptionPlan.DoesNotExist:
            logger.error(f"❌ No SubscriptionPlan found for price_id {price_id}")
            return None, None
