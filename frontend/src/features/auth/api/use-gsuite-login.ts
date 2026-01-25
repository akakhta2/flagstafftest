import { useState } from "react";

import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";

import toastHelper from "../../../lib/tostify.helper";
import { StorageKeys, useStorage } from "../../../shared";
import { useGoogleAuth } from ".";
import { GoogleAuthPayload } from "../auth.types";

interface GoogleUser {
    name: string;
    email: string;
    isNewUser?: boolean;
}

interface UseGsuiteLoginOptions {
    onSuccess?: (user: GoogleUser) => void;
    onError?: (error: string) => void;
}

export const useGsuiteLogin = ({ onSuccess, onError }: Readonly<UseGsuiteLoginOptions>) => {
    const { setMultipleItems } = useStorage();
    const { mutate, isPending } = useGoogleAuth();
    const [isFetchingUser, setIsFetchingUser] = useState(false);

    const login = useGoogleLogin({
        onSuccess: (tokenResponse) => {
            setIsFetchingUser(true);
            axios
                .get("https://www.googleapis.com/oauth2/v3/userinfo", {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                })
                .then((res) => {
                    const payload: GoogleAuthPayload = {
                        access_token: tokenResponse.access_token,
                    };
                    mutate(payload, {
                        onSuccess: (response) => {
                            if (response.access) {
                                const googleUserInfo: GoogleUser = {
                                    name: res.data.name,
                                    email: res.data.email,
                                    isNewUser: response.is_new_user,
                                };
                                setMultipleItems({
                                    [StorageKeys.TOKEN]: response.access,
                                    [StorageKeys.REFRESH_TOKEN]: response.refresh,
                                    [StorageKeys.USER_DETAIL]: googleUserInfo,
                                    [StorageKeys.USER_NAME]: response.name,
                                    [StorageKeys.BRAND_NAME]: response?.brand ?? null,
                                    [StorageKeys.USER_ROLE]: response?.role ?? null,
                                    [StorageKeys.TENANT_TYPE]: response?.tenant_type ?? null,
                                });
                                onSuccess?.(googleUserInfo);
                            } else {
                                const message = 'Access token not found';
                                toastHelper.error(message);
                                onError?.(message);
                            }
                        },
                        onError: (err) => {
                            const message = err.response?.data?.detail ?? 'Google Signup failed';
                            toastHelper.error(message);
                            onError?.(message);
                        },
                        onSettled: () => {
                            setIsFetchingUser(false);
                        },
                    });
                })
                .catch((err) => {
                    const message = err.message ?? "Google login failed";
                    toastHelper.error(message);
                    onError?.(message);
                    setIsFetchingUser(false);
                });
        },
        onError: (error) => {
            toastHelper.error(error.error_description);
            onError?.(error.error_description);
        },
    });
    return {
        login,
        isLoading: isFetchingUser || isPending,
    };
};
