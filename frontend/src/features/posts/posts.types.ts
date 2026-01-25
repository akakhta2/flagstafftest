import { PostStatus } from '../../shared';

export interface Post {
    id: number;
    campaign: string | null;
    content: string;
    account: number;
    scheduled_time?: string | null;
    status: PostStatus;
    user_name: string;
    account_image: string | null;
    account_name: string;
    created_at: string;
    media_url: string | null;
    title: string;
    media_files: Array<{ id: number; url: string }> | null;
    review_comment?: string | null;
    analytics?: {
        likes: number;
        retweets: number;
        replies: number;
    } | null;
    reviewer_details?: {
        account_image: string | null;
        account_name: string;
        role: string;
    } | null;
    comment_time?: string | null;
    playground_session_id?: number;
}
