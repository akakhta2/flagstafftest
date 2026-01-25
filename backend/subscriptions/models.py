from django.db import models
from users.models import User

class SubscriptionPlan(models.Model):

    PLAN_CHOICES=[
       ('trial', 'Trial'),
       ('starter', 'Starter'),
       ('growth', 'Growth'),
       ('pro', 'Pro')
    ]

    plan_name = models.CharField(max_length=50, choices=PLAN_CHOICES, unique=True)
    information = models.TextField(blank=True, null=True)
    stripe_product_id = models.CharField(max_length=100, blank=True, null=True)
    stripe_price_id_monthly = models.CharField(max_length=100, blank=True, null=True)
    stripe_price_id_yearly = models.CharField(max_length=100, blank=True, null=True)
    monthly_price = models.DecimalField(max_digits=10, decimal_places=2)
    annual_price = models.DecimalField(max_digits=10, decimal_places=2)

    feature_description = models.TextField(blank=True, null=True)

    brands_count = models.IntegerField(default=0)
    users_count = models.IntegerField(default=0)
    social_accounts_count = models.IntegerField(default=0)
    ai_content_credit = models.IntegerField(default=0)
    posts_per_month = models.IntegerField(default=0)
    drafts_per_post = models.IntegerField(default=0)
    compaigns_count = models.IntegerField(default=0)
    posts_per_compaign = models.IntegerField(default=0)
    trend_updates_per_day = models.IntegerField(default=0)
    analytics_duration_months = models.IntegerField(default=0)


    tenant = models.ForeignKey('tenants.Tenant', on_delete=models.CASCADE, related_name='subscription_plans', null=True, blank=True)

    def __str__(self):
        return self.get_plan_name_display()
    
    def get_price(self, is_annual=False):
        return self.annual_price if is_annual else self.monthly_price
    

class UserActivePlan(models.Model):

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='active_plans')
    subscription_plan = models.ForeignKey(SubscriptionPlan, on_delete=models.SET_NULL, null=True, blank=True)
    plan_type = models.CharField(max_length=20, choices=[('monthly', 'Monthly'), ('yearly', 'Yearly')], default='monthly')
    remaining_brands_count = models.IntegerField(default=0)
    remaining_users_count = models.IntegerField(default=0)
    remaining_social_accounts_count = models.IntegerField(default=0)
    remaining_ai_content_credit = models.IntegerField(default=0)
    remaining_posts_per_month = models.IntegerField(default=0)
    remaining_drafts_per_post = models.IntegerField(default=0)
    remaining_campaigns_count = models.IntegerField(default=0)
    remaining_posts_per_campaign = models.IntegerField(default=0)
    remaining_trend_updates_per_day = models.IntegerField(default=0)
    start_date = models.DateTimeField(auto_now_add=True)
    end_date = models.DateTimeField()

    def __str__(self):
        return f"Active Plan for {self.user.email}"
    

class PaymentHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='payment_histories')
    subsciption_plan = models.ForeignKey(SubscriptionPlan, on_delete=models.SET_NULL, null=True, blank=True)
    payment_amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_date = models.DateTimeField(auto_now_add=True)
    payment_status = models.CharField(max_length=50)

    def __str__(self):
        return f"Payment of {self.payment_amount} by {self.user.email} on {self.payment_date}"
 