import stripe
from django.conf import settings
from subscriptions.models import SubscriptionPlan
stripe.api_key = settings.STRIPE_TEST_SECRET_KEY



def create_stripe_customer(user):
    try:
        customer = stripe.Customer.create(
            email=user.email,
        )
        return customer   # return the full customer object
    except stripe.error.StripeError as e:
        raise Exception(f"Stripe error: {str(e)}")
def create_stripe_plan(plan_name, monthly_price, annual_price):
    """
    Create Stripe plans for monthly and annual subscriptions.
    """

    try:
        product = stripe.Product.create(
            name=f"{plan_name} Subscription Plan",
            description=f"{plan_name} plan description here",
        )

        monthly_price_obj = stripe.Price.create(
            unit_amount=int(monthly_price * 100),  # Amount in cents
            currency="usd",
            recurring={"interval": "month"},
            product=product.id,
        )

        yearly_price_obj = stripe.Price.create(
            unit_amount=int(annual_price * 100),  # Amount in cents
            currency="usd",
            recurring={"interval": "year"},
            product=product.id,
        )

        return product.id, monthly_price_obj.id, yearly_price_obj.id

    except stripe.error.StripeError as e:
        print(f"⚠️ Stripe error: {e}")
        return None, None, None

    except Exception as e:
        print(f"⚠️ Error creating Stripe plan: {e}")
        return None, None, None




def create_stripe_plans_for_all():
    print("hello",settings.STRIPE_TEST_SECRET_KEY)  # make sure it prints your test secret key
    plans = SubscriptionPlan.objects.all()

    if not plans.exists():
        print("No subscription plans found.")
        return

    for plan in plans:

       
        try:
             #Call the Stripe function to create a product and price
            product_id, monthly_price_id, annual_price_id = create_stripe_plan(
                plan.plan_name,
                float(plan.monthly_price),
                float(plan.annual_price)
            )
            if product_id and monthly_price_id and annual_price_id:
                # Save the Stripe IDs back to the SubscriptionPlan model
                plan.stripe_product_id = product_id
                plan.stripe_price_id_monthly = monthly_price_id
                plan.stripe_price_id_yearly = annual_price_id
                plan.save()
              
                print(f"✅ Created Stripe plan for: {plan.plan_name}")
                print(f"   Product ID: {product_id}")
                print(f"   Monthly Price ID: {monthly_price_id}")
                print(f"   Yearly Price ID: {annual_price_id}\n")
            else:
                print(f"Failed to create Stripe plan for {plan.plan_name}")
            

        except Exception as e:
            print(f"Error creating Stripe plan for {plan.plan_name}: {e}")
            continue
        