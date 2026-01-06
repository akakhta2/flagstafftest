import { ReactNode } from 'react';

import { TabsLabelMap } from './campaigns-dashboard.constants';
import { CampaignsStatus } from '../campaigns.types';

export interface Campaign {
    id: number;
    name: string;
    goal: string;
    start_date: string;
    end_date: string;
    target_audience: string;
    number_of_posts: number;
    comment_count: number;
    location?: string;
    created_at: string;
    time: string;
    status: CampaignsStatus;
    brand: number;
    account: number;
    created_by: string;
    profile_image: string | null;
    account_name: string;
    comment: number;
}

export enum TabLabels {
    ALL = 'All',
    IN_REVIEW = 'In Review',
    IN_DRAFT = 'In Draft',
    PUBLISHED = 'Published',
    IN_PROGRESS = 'In Progress',
    REVISION_REQUESTED = 'Revision Requested',
    REJECTED = 'Rejected',
}

export interface PostsTabItem {
    label: (typeof TabsLabelMap)[CampaignsStatus];
    value: CampaignsStatus;
    content: ReactNode;
    count?: number;
}

export interface PostsGlobalFilter {
    account_id: string | number | null;
}

export interface PostsFilter extends PostsGlobalFilter {
    status: CampaignsStatus;
}

export type ProcessPostAction = 'accept' | 'reject' | 'revision';

export interface ProcessPostPayload {
    action: ProcessPostAction;
    comment?: string;
}

export interface ProcessPostResponse {
    message: string;
    post_id: number;
    status: string;
    comment: string;
}
