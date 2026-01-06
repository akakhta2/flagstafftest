from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from subscriptions.models import SubscriptionPlan
import stripe
from django.conf import settings
from subscriptions.utils import create_stripe_customer
import logging
stripe.api_key = settings.STRIPE_TEST_SECRET_KEY
logger = logging.getLogger(__name__)
class SubscriptionPlanListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        """
        Retrieve all available subscription plans with monthly and annual prices.
        Only authenticated users can access this.
        """
        try:
            # Fetch all subscription plans
            subscription_plans = SubscriptionPlan.objects.all()

            # Prepare the data to be serialized
            plan_data = []
            for plan in subscription_plans:
                plan_dict = {
                    "name": f"{plan.plan_name.capitalize()}",  # e.g. "PlanName.Trial"
                    "planDescription": f"{plan.information}",  # Customize this based on your requirements
                    "pricePerMonth": str(plan.monthly_price),  # Monthly price
                    "pricePerYear": str(plan.annual_price),  # Annual price
                    "featuresDescription": plan.feature_description,  # Your new feature_description field
                    "plan_id": plan.stripe_product_id,
                    "features": [
                        f"Manage {plan.brands_count} brand{'s' if plan.brands_count > 1 else ''}",
                        f"Add {plan.users_count} team member{'s' if plan.users_count > 1 else ''}",
                        f"Connect {plan.social_accounts_count} social account{'s' if plan.social_accounts_count > 1 else ''}",
                        f"{plan.ai_content_credit} AI content credit{'s' if plan.ai_content_credit > 1 else ''}",
                        f"{plan.posts_per_month} post{'s' if plan.posts_per_month > 1 else ''} each month",
                        f"{plan.drafts_per_post} draft{'s' if plan.drafts_per_post > 1 else ''} per post",
                        f"{plan.compaigns_count} campaign{'s' if plan.compaigns_count > 1 else ''}, {plan.posts_per_compaign} post{'s' if plan.posts_per_compaign > 1 else ''} each",
                        f"{plan.trend_updates_per_day} trend update{'s' if plan.trend_updates_per_day > 1 else ''} per day",
                        f"{plan.analytics_duration_months} month{'s' if plan.analytics_duration_months > 1 else ''} of analytics"
                    ]
                }
                plan_data.append(plan_dict)

            # Return the subscription plan data as a response
            return Response(plan_data, status=status.HTTP_200_OK)

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class SelectSubscriptionPlanView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        """
        Select a subscription plan. The frontend will call this API to select a plan.
        After the plan is selected, the user can proceed with the payment.
        """
        plan_id = request.data.get('plan_id')
        plan_type = request.data.get('plan_type')  # 'monthly' or 'annual'
      

        if not plan_id or not plan_type:
            return Response({'error': 'plan_id and plan_type are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Fetch the subscription plan from the database
            subscription_plan = SubscriptionPlan.objects.get(stripe_product_id=plan_id)
        except SubscriptionPlan.DoesNotExist:
            return Response({'error': 'Subscription plan not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Proceed to create the Stripe Checkout session and return the session URL
        # Here we just return the plan details, but you can also pass them to the subscription process
        return Response({
            "plan_id": subscription_plan.stripe_product_id,
            "plan_name": subscription_plan.plan_name,
            "price_per_month": subscription_plan.monthly_price,
            "price_per_year": subscription_plan.annual_price,
            "features": [
                f"Manage {subscription_plan.brands_count} brand{'s' if subscription_plan.brands_count > 1 else ''}",
                f"Add {subscription_plan.users_count} team member{'s' if subscription_plan.users_count > 1 else ''}",
                f"Connect {subscription_plan.social_accounts_count} social account{'s' if subscription_plan.social_accounts_count > 1 else ''}",
                f"{subscription_plan.ai_content_credit} AI content credit{'s' if subscription_plan.ai_content_credit > 1 else ''}",
                f"{subscription_plan.posts_per_month} post{'s' if subscription_plan.posts_per_month > 1 else ''} each month",
                f"{subscription_plan.drafts_per_post} draft{'s' if subscription_plan.drafts_per_post > 1 else ''} per post"
            ]
        }, status=status.HTTP_200_OK)




def check_price_details(price_id):
    price = stripe.Price.retrieve(price_id)
    product = stripe.Product.retrieve(price.product)

    return price

class SubscriptionPlanSubscribeView(APIView):
    permission_classes = [IsAuthenticated]

  
    def post(self, request, *args, **kwargs):
        plan_id = request.data.get('plan_id')
        plan_type = request.data.get('plan_type')
        payment_method_id = request.data.get('paymentMethodId')

        if not plan_id or not plan_type:
            return Response(
                {"error": "plan_id and plan_type are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            subscription_plan = SubscriptionPlan.objects.get(stripe_product_id=plan_id)
        except SubscriptionPlan.DoesNotExist:
            return Response(
                {"error": "Subscription plan not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if plan_type == 'monthly':
            price_id = subscription_plan.stripe_price_id_monthly
        elif plan_type == 'annual':
            price_id = subscription_plan.stripe_price_id_yearly
        else:
            return Response(
                {"error": "Invalid plan_type. Must be 'monthly' or 'annual'."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not request.user.stripe_customer_id:
            customer = create_stripe_customer(request.user)
            request.user.stripe_customer_id = customer.id
            request.user.save()
            
        else:
            customer = stripe.Customer.retrieve(request.user.stripe_customer_id)
            logger.info(f"ℹ️ Retrieved existing Stripe customer {customer.id} for {request.user.email}")

        try:
            # Attach payment method
            stripe.PaymentMethod.attach(payment_method_id, customer=customer.id)
            logger.info(f"✅ Attached payment method {payment_method_id} to customer {customer.id}")

            # Set as default payment method
            stripe.Customer.modify(
                customer.id,
                invoice_settings={"default_payment_method": payment_method_id},
            )
            logger.info(f"✅ Set {payment_method_id} as default payment method for {customer.id}")

            # Create subscription
            subscription = stripe.Subscription.create(
                customer=customer.id,
                items=[{"price": price_id}],
                payment_behavior="default_incomplete",  # recommended
                expand=["latest_invoice.payment_intent", "latest_invoice.confirmation_secret"],
                payment_settings={
                    "payment_method_types": ["card"],
                    "save_default_payment_method": "on_subscription",
                },
                off_session=False,
            )
            invoice = stripe.Invoice.retrieve(
                subscription.latest_invoice.id,
                expand=["payment_intent","confirmation_secret"],
            )

            client_secret = None

            if hasattr(invoice, "confirmation_secret") and invoice.confirmation_secret:
                client_secret = invoice.confirmation_secret
                print("✅ Using confirmation_secret:")
           

            if subscription.latest_invoice:
                latest_invoice = subscription.latest_invoice
                print(f"📄 Invoice: {latest_invoice.id}")
                print(f"   Amount due: {latest_invoice.amount_due}")
                print(f"   Status: {latest_invoice.status}")
                print(f"   Total: {latest_invoice.collection_method}")
                print("secrett key",invoice.confirmation_secret )
                

            response_data = {
                "subscription_id": subscription.id,
                "client_secret": client_secret,
                "status": subscription.status,
            }

            if subscription.status == "incomplete":
                response_data["message"] = "Payment confirmation required"
                response_data["requires_action"] = True
            elif subscription.status == "active":
                response_data["message"] = "Subscription activated successfully"
                response_data["requires_action"] = False
            else:
                response_data["message"] = f"Subscription status: {subscription.status}"

            return Response(response_data, status=status.HTTP_200_OK)

        except stripe.error.CardError as e:
            # Card was declined
            print(f"❌ Card error: {str(e)}")
            return Response(
                {
                    'error': f"Card error: {e.user_message}",
                    'code': e.code
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        except stripe.error.StripeError as e:
            
            return Response(
                {
                    'error': f"Payment processing error: {str(e)}"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        except Exception as e:
            
            return Response(
                {
                    'error': f"An error occurred: {str(e)}"
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
