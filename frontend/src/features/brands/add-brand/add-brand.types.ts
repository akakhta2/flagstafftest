import { SuccessResponse } from '../../../shared';

export type BrandDetails = {
    brand_name: string;
    industry: string;
    bio: string;
};

export type InviteTeamMemberDetails = {
    email: string;
    role: string;
    brand_id: number;
};

export interface StepConfigMap {
    stepOneData: BrandDetails;
    stepTwoData: {};
    stepThreeData: InviteTeamMemberDetails;
}

export interface CreateBrandResponse extends SuccessResponse {
    brand: {
        id: number;
        brand_name: string;
        industry: string;
        timezone: string;
        goals: string;
        created_at: string;
    };
}
