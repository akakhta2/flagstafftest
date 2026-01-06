export interface TwitterCallbackPayload {
    code: string;
    state: string;
    code_verifier: string;
}

export interface TwitterCallbackResponse {
    account: {
        id: number;
        name: string;
        platform: string;
        username_twitter: string;
        profile_image: string;
    };
    tokens: {
        access_token: string;
        refresh_token: string;
        expires_at: number;
    };
}
