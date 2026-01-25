export interface CampaignSuggestion {
    draft_id: number;
    name: string;
    goal: string;
    targeted_audience: {
        age: Array<string>;
        gender: Array<string>;
    };
    platform: string;
    duration: {
        start_date: string;
        end_date: string;
    };
    post_count: number;
    platform_icon: string;
    summary?: string;
}

export interface CreatePreviewPayload {
    goal: string;
    account_id: number;
}

export interface CreateCampaignPayload {
    name: string;
    goal: string;
    summary: string;
    targeted_audience: {
        age: Array<string>;
        gender: Array<string>;
    };
    start_date: string;
    end_date: string;
    post_count: number;
    account_id: number;
}

export interface CreateCampaignResponse {
    detail: string;
    campaign: {
        id: number;
        name: string;
        start_date: string;
        end_date: string;
        total_posts: number;
    };
    posts: Array<{
        post_number: number;
        title: string;
        content: string;
        scheduled_time: string;
        platform_post_id: number;
        account: string;
    }>;
}
