import { Accounts, AccountsLabel } from '.';

export type NavItem = {
    label: string;
    path: string;
};

export interface ErrorContract {
    detail: string;
}

export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    total_pages: number;
    page_size: number;
    current_page: number;
    results: Array<T>;
}

export interface SelectItem {
    label: string;
    value: string | number;
}

export interface SuccessResponse {
    message: string;
}

export enum ProfileRoleLabels {
    BRAND_ADMIN = 'Brand Admin',
    TEAM_MEMBER = 'Team Member',
    VIEW_ONLY = 'View Only',
    MANAGER = 'Manager',
    ENTERPRISE_ADMIN = 'Enterprise Admin',
    FLAG_STAFF_SOCIAL_ADMIN = 'Flagstaff Social Admin',
}

export interface ConnectedSocialAccount {
    id: number;
    account_holder_name: string | null;
    profile_image_url: string | null;
    social_platform: string;
    social_username: string;
    social_user_id: number;
    managed_by: string;
}

export interface SocialPlatform {
    label: (typeof AccountsLabel)[keyof typeof AccountsLabel];
    value: (typeof Accounts)[keyof typeof Accounts];
    is_enabled: boolean;
}

export enum PostStatus {
    ALL = 'all',
    REVIEW = 'review',
    DRAFT = 'draft',
    POSTED = 'posted',
    SCHEDULED = 'scheduled',
    REVISION = 'revision',
    REJECTED = 'rejected',
}

export enum PlanDuration {
    ANNUAL = 'ANNUAL',
    MONTHLY = 'MONTHLY',
}

export enum PlanName {
    Trial = 'Trial',
    Starter = 'Starter',
    Growth = 'Growth',
    Pro = 'Pro',
    Enterprise = 'Enterprise',
}

export type PlanDurationLower = Lowercase<`${PlanDuration}`>;

export interface SelectSubscriptionPlanPayload {
    plan_id: string;
    plan_type: PlanDurationLower;
}
