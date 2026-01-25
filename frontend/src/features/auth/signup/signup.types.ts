import { PlanDetail, PlanDuration } from '../../../shared';

export interface SignupData {
    name: string;
    email: string;
    password1: string;
    password2: string;
    isTermsAccepted: boolean;
}

export type SignupPayload = Omit<SignupData, 'isTermsAccepted'>;

export enum ProfileType {
    ENTERPRISE = 0,
    INDIVIDUAL = 1,
    BRAND = 2,
}

export type ProfileTypeData = {
    profileType: ProfileType | undefined;
    brandName: string;
    industry: string;
    custom_industry: string;
    timeZone: string;
    goals: Array<string>;
    custom_goal: string;
    description: string;
};

export interface PlanData {
    selectedDuration: PlanDuration;
    plan: PlanDetail;
}

export interface StepsData {
    stepOneData: SignupData;
    stepTwoData: ProfileTypeData;
    stepThreeData: PlanData;
    stepFourData: BillingFormValues;
}

export interface BillingFormValues {
    cardHolderName: string;
    country: string;
}

export type StepConfigMap = {
    stepOneData: SignupData;
    stepTwoData: ProfileTypeData;
    stepThreeData: PlanData;
    stepFourData: BillingFormValues;
};

export interface CreateTenantPayload {
    tenant_type: number;
    name: string;
    industry: string;
    timezone: string;
    goals: Array<string>;
    custom_industry: string;
    custom_goal: string;
    tell_us_more: string;
}

export interface CreateTenantResponse {
    tenant: {
        id: number;
        name: string;
        tenant_type: number;
        timezone: string;
        created_at: string;
    };
    detail: {
        id: number;
        tenant_id: number;
        industry: string;
        timezone: string;
        goal: string;
        tell_us_more: string;
        tenant_type: number;
        created_at: string;
        name: string;
    };
}

export interface BillingPayload {
    paymentMethodId: string;
    plan_id: string;
    plan_type: string;
}

export interface BillingResponse {
    subscription_id: string;
    client_secret: {
        client_secret: string;
        type: string;
    };
    status: string;
    message: string;
    requires_action?: string;
    pendingSetupIntentClientSecret?: boolean;
}

export interface AcceptInvitationFormData {
    name: string;
    email: string;
    password: string;
}

export interface AcceptInvitationPayload extends AcceptInvitationFormData {
    uid: string;
    token: string;
}

export interface AcceptInvitationResponse {
    message: string;
}

export interface LoggedInUserProfileData {
    name: string;
    role: string;
    brand: string;
    tenant_type: string;
}
