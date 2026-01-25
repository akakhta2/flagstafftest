import { ReactNode } from 'react';

import { PostStatus } from '../../../shared';
import { TabsLabelMap } from './posts-dashboard.constants';

export enum TabLabels {
    ALL = 'All',
    IN_REVIEW = 'In Review',
    IN_DRAFT = 'In Draft',
    POSTED = 'Posted',
    SCHEDULED = 'Scheduled',
    REVISION_REQUESTED = 'Revision Requested',
    REJECTED = 'Rejected',
}

export interface PostsTabItem {
    label: (typeof TabsLabelMap)[PostStatus];
    value: PostStatus;
    content: ReactNode;
    count?: number;
}

export interface PostsGlobalFilter {
    selectedAccount: string | number | null;
}

export interface PostsFilter extends PostsGlobalFilter {
    status: PostStatus;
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
