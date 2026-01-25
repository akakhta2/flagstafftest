import { PostStatus } from '../../../shared';
import { CampaignsStatus } from '../campaigns.types';

export interface CampaignDetailResponse {
    campaign_id: number;
    campaign_name: string;
    total_posts: number;
    campaign_goal: string;
    target_audience: {
        age: Array<string>;
        gender: Array<string>;
    };
    start_date: string;
    end_date: string;
    campaign_status: CampaignsStatus;
    campaign_comment?: string;
    posts: Array<{
        post_id: number;
        platform: string;
        account: string;
        content: string;
        scheduled_time: string;
        status: PostStatus;
        attachments_count: number;
        playground_session_id: number;
    }>;
}

export interface RunCampaignResponse {
    detail: string;
    campaign: {
        id: number;
        name: string;
        status: CampaignsStatus;
    };
    status?: string;
}

export interface RejectCampaignPayload {
    reason: string;
}

export interface ReviseCampaignPayload {
    comment: string;
}

export interface SaveAsDraftResponse {
    detail: string;
}
