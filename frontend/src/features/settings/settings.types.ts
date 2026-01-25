import { PlanDurationLower, SuccessResponse } from '../../shared';

export interface SubscriptionsAndPaymentResponse {
    current_plan: {
        id: string;
        plan_id: string;
        name: string;
        expiry_date: string;
        price: string;
        plan_type: PlanDurationLower;
        features: Array<string>;
    };
    credits_usage: {
        total: number;
        remaining: number;
    };
    billing_details: {
        email: string;
        card: string;
        next_payment: string;
        amount: string;
    };
    invoices: Array<{
        invoice_no: string;
        date: string;
        purchase_type: string;
        amount: string;
        status: string;
        invoice_pdf: string;
    }>;
}

export interface EditPaymentMethodPayload {
    paymentMethodId: string;
}

export interface EditPaymentMethodResponse {
    success: boolean;
    message: string;
    card_last4: string;
}

export interface PreviewUpgradeSubscriptionResponse {
    is_upgrading_plan: boolean;
    current_plan: {
        id: string;
        plan_id: string;
        name: string;
        expiry_date: string;
        price: string;
        plan_type: PlanDurationLower;
        features: Array<string>;
    };
    selected_plan: {
        id: string;
        plan_id: string;
        name: string;
        expiry_date: string;
        price: string;
        plan_type: PlanDurationLower;
        features: Array<string>;
    };
    amount: {
        previously_paid: string;
        new_plan_price: string;
        credit_applied: string;
        total_amount: string;
    };
}

export interface PreviewUpgradeSubscriptionPayload {
    new_plan_id: string;
    new_plan_type: PlanDurationLower;
}

export interface UpgradePaymentPayload {
    new_plan_id: string;
    new_plan_type: PlanDurationLower;
    paymentMethodId?: string;
}

export interface UpgradePaymentResponse extends SuccessResponse {
    amount_charged: string;
    billing_interval: PlanDurationLower;
    new_plan: string;
    client_secret: string;
    subscription_status?: string;
    payment_completed?: boolean;
}
