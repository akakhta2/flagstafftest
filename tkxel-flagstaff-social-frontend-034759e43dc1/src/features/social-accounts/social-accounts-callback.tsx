import { useEffect } from 'react';

import { useSearchParams, useNavigate } from 'react-router-dom';

import { StorageKeys, useStorage } from '../../shared';
import { PagesRoutes } from '../../routes';
import { useTwitterCallback } from './api';
import toastHelper from '../../lib/tostify.helper';
import { Loader } from '../../ui';
import { TwitterCallbackPayload } from './social-accounts.types';
import { twitterAuthVersion } from '../../lib';

const SocialAccountsCallback = () => {
    const { setItem, getItem } = useStorage();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { mutate, isPending } = useTwitterCallback();

    useEffect(() => {
        const code = searchParams.get('code');
        const oAuthToken = searchParams.get('oauth_token');
        const oAuthVerifier = searchParams.get('oauth_verifier');
        const savedState = getItem(StorageKeys.TWITTER_STATE);
        const savedCodeVerifier = getItem(StorageKeys.CODE_VERIFIER);

        let payload: TwitterCallbackPayload;

        payload =
            twitterAuthVersion() === '1.0.0'
                ? {
                      code_verifier: oAuthToken,
                      state: savedState,
                      code: oAuthVerifier,
                  }
                : {
                      code_verifier: savedCodeVerifier,
                      state: savedState,
                      code,
                  };

        mutate(payload, {
            onSuccess: (response) => {
                setItem(StorageKeys.CONNECTED_ACCOUNT, response.account);
                setItem(
                    StorageKeys.TWITTER_ACCESS_TOKEN,
                    response.tokens.access_token
                );
            },
            onError: (err) => {
                const detail =
                    err.response?.data?.detail ??
                    'Failed to get User Info & Tokens';
                toastHelper.error(detail);
            },
            onSettled: () => {
                navigate(`../${PagesRoutes.SOCIAL_ACCOUNTS}`);
            },
        });
    }, [searchParams, navigate, getItem, mutate, setItem]);

    return (
        <div className="flex items-center justify-center min-h-screen">
            {isPending && (
                <div className="flex flex-col gap-2">
                    <Loader message="Connecting your account..." />
                </div>
            )}
        </div>
    );
};

export default SocialAccountsCallback;
