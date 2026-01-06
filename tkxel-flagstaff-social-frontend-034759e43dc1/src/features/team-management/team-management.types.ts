import { PaginatedResponse } from '../../shared';
import { TeamMemberStatus } from './team-management.constants';

export interface InviteTeamMemberPayload {
    email: string;
    role: string;
    brand_id: number;
}

export interface InviteTeamMemberResponse {
    detail: string;
}

export interface TeamManagementGlobalFilters {
    search: string;
    status: string;
}

export interface TeamMember {
    id: number | null;
    name: string | null;
    email: string;
    role: string;
    status: TeamMemberStatus;
    is_active: boolean;
    date_joined: string;
    brand_name: Array<string>;
}

export interface RolesAndPermissions {
    role: string;
    subscription: string;
    brand_management: string;
    social_accounts: string;
    user_management: string;
    credits: string;
    campaigns: string;
    posts: string;
    approvals: string;
    analytics_and_reportings: string;
    tenant_management: string;
}

export interface TeamManagementFilters extends TeamManagementGlobalFilters {
    pageNumber: number;
    pageSize: number;
    archived: boolean;
}

export type TeamMembersResponse = PaginatedResponse<TeamMember>;
export type RolesAndPermissionsResponse = {
    roles: Array<RolesAndPermissions>;
};

type BrandDetail = {
    id: number;
    name: string;
};

export interface TeamMemberProfileData {
    id: number;
    name: string;
    email: string;
    role: string;
    post_count: number;
    campaign_count: number;
    brands: Array<BrandDetail>;
    tenant_type: string;
    status: keyof typeof TeamMemberStatus;
    creditsUsage: {
        total: number;
        remaining: number;
    };
    image: string;
}

export interface BrandsAndRolesResponse {
    allowed_roles: Array<string>;
    allowed_brands: Array<BrandDetail>;
}

export enum UpdateStatusAction {
    ARCHIVE = 'archive',
    BLOCK = 'block',
}

export interface UpdateStatusTeamMemberPayload {
    id: number;
    action: UpdateStatusAction;
}

export interface EditProfileResponse {
    message: string;
    user: {
        id: number;
        email: string;
        name: string;
        role: string;
        brand: string;
        updated_by: string;
    };
}
