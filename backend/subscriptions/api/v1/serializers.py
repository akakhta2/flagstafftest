from rest_framework import serializers

from subscriptions.models import SubscriptionPlan

class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields=[
             'id',  # pk
            'plan_name',
            'monthly_price',
            'annual_price',
            'brands_count',
            'users_count',
            'social_accounts_count',
            'ai_content_credit',
            'posts_per_month',
            'drafts_per_post',
            'compaigns_count',
            'posts_per_compaign',
            'trend_updates_per_day',
            'analytics_duration_months',
            'feature_description',
            'information',
            'stripe_product_id',
        ]