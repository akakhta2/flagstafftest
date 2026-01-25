export interface ResetEmailPayload {
    email: string;
}

export interface ResetEmailResponse {
    detail: string;
}

export interface SetupNewPasswordPayload {
    uid: string;
    token: string;
    new_password1: string;
    new_password2: string;
}

export interface SetupNewPasswordResponse {
    detail: string;
}