from django.contrib import admin
from .models import SubscriptionPlan, UserActivePlan, PaymentHistory


@admin.register(SubscriptionPlan)
class SubscriptionPlanAdmin(admin.ModelAdmin):
    list_display = (
        "plan_name", "monthly_price", "annual_price",
        "brands_count", "users_count", "social_accounts_count",
        "ai_content_credit", "posts_per_month", "compaigns_count",
    )
    list_filter = ("plan_name",)
    search_fields = ("plan_name", "stripe_product_id")
    ordering = ("monthly_price",)
    readonly_fields = ("tenant",)  # optional — if you don’t want tenant edited manually


@admin.register(UserActivePlan)
class UserActivePlanAdmin(admin.ModelAdmin):
    list_display = (
        "user", "subscription_plan", "plan_type",
        "remaining_brands_count", "remaining_users_count",
        "remaining_social_accounts_count", "remaining_ai_content_credit",
        "start_date", "end_date", "is_active",
    )
    list_filter = ("plan_type", "subscription_plan")
    search_fields = ("user__email", "subscription_plan__plan_name")
    ordering = ("-start_date",)

    # custom helper to show plan status
    def is_active(self, obj):
        from django.utils import timezone
        return obj.end_date > timezone.now()
    is_active.boolean = True
    is_active.short_description = "Active?"


@admin.register(PaymentHistory)
class PaymentHistoryAdmin(admin.ModelAdmin):
    list_display = ("user", "subsciption_plan", "payment_amount", "payment_status", "payment_date")
    list_filter = ("payment_status",)
    search_fields = ("user__email", "subsciption_plan__plan_name")
    ordering = ("-payment_date",)
