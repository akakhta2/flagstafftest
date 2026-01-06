import { PostStatus } from '../../shared';

export interface SchedulerEvent {
    id: string;
    name: string;
    start: string | Date;
    content: string;
    end: string | Date;
    type: 'post' | 'campaign';
    account: string;
    scheduled_time: string;
    created_at: string;
    status: PostStatus;
    attachment_count: number;
    playground_session_id?: number | null;
    account_image?: string | null;
    social_username?: string | null;
    number_of_posts?: number | null;
    goal?: string | null;
    media_files?: Array<{
        id: number;
        url: string;
    }> | null;
    originalStart?: string;
    originalEnd?: string;
}

export interface ScheduleFilter {
    accountId: number;
}
