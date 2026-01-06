import { MediaFile } from '../../ui';

export interface CreatePostSessionResponse {
    message: string;
    session_id: number;
}

export interface UpdatePostSessionPayload {
    sessionId: number;
    accountId: number | null;
    mediaFiles: Array<{
        id: string;
        file: File;
        url: string;
    }>;
    deleteMediaIds?: Array<string>;
}

export interface CreatePromptPayload {
    prompt: string;
}

export interface CreatePromptResponse {
    mock_response: string;
    version_number: string;
    version_id: number;
}

export interface Prompt {
    id: number;
    prompt: string;
    response: string;
    model_used: string;
    temperature: number;
    tokens_used: number;
    created_at: string;
    version_number: string;
}

export interface PromptResponse {
    session_id: number;
    prompts: Array<Prompt>;
}

export interface Version {
    id: number;
    version_number: string;
    content: string;
    created_at: string;
    author: string;
    image?: string;
    title?: string;
}

export interface CreateTwitterPostPayload {
    account_id: number;
    scheduled_time?: string;
}

export interface CreateTwitterPostResponse {
    message: string;
    tweet_id: number;
    version_id: number;
    version_number: number;
}

export interface UpdatePromptPayload {
    content: string;
    versionId?: number;
}

export interface UpdatePromptResponse {
    message: string;
    version_id: number;
    updated_content: string;
}

export interface ReviseTwitterPostPayload {
    content: string;
    scheduled_time?: string;
}

export interface RevisePostResponse {
    message: string;
    post_id: number;
    status: string;
}

export interface PostBySessionIdResponse {
    session_id: number;
    account_id: number;
    media_files: Array<MediaFile>;
    prompt_history: Array<{
        prompt: string;
        response: string;
        version_number: string;
        version_id: number;
    }>;
    selected_response: {
        prompt: string;
        response: string;
        version_number: string;
        version_id: number;
    };
}

export type PostBuilderMode = 'create' | 'edit';

export interface PostBuilderProps {
    initialPost?: PostBySessionIdResponse;
    mode?: PostBuilderMode;
}

export interface AddPostCampaign extends CreateTwitterPostPayload {
    campaign_id: number;
    scheduled_time?: string;
}

export interface UpdateCampaignPostPayload {
    content: string;
    scheduled_time?: string;
}
