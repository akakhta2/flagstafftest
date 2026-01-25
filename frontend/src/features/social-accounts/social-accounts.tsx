import { useCallback, useEffect, useState } from 'react';

import { OnboardingLayout } from '../../layouts';
import { AccountConnectedSuccess, SocialPlatforms } from './components';

import { TwitterCallbackResponse } from './social-accounts.types';
import {
    Accounts,
    SocialPlatform,
    StorageKeys,
    useDisconnectSocialAccount,
    useGetTwitterAuthUrl,
    useStorage,
} from '../../shared';

import toastHelper from '../../lib/tostify.helper';

const SocialAccounts = () => {
    const [showSuccess, setShowSuccess] = useState(false);
    const [authUrl, setAuthUrl] = useState<string>(undefined);
    const [userAccount, setUserAccount] =
        useState<TwitterCallbackResponse['account']>(null);
    const { getItem, removeItem, setItem } = useStorage();
    const { data, isLoading, error } = useGetTwitterAuthUrl();
    const { mutate: disconnect, isPending } = useDisconnectSocialAccount();

    const handleOnAddAnotherAccount = useCallback(() => {
        removeItem(StorageKeys.CONNECTED_ACCOUNT);
        removeItem(StorageKeys.IS_COMING_FROM_ACCOUNT_MANAGEMENT);
        setUserAccount(null);
        setShowSuccess(false);
    }, [removeItem]);

    const handleDisconnect = useCallback(() => {
        const userAccount = getItem(StorageKeys.CONNECTED_ACCOUNT);
        disconnect(
            {
                account_id: userAccount?.id,
            },
            {
                onSuccess: (res) => {
                    toastHelper.success(
                        res?.message ?? 'Account Disconnected Successfully'
                    );
                    removeItem(StorageKeys.CONNECTED_ACCOUNT);
                    removeItem(StorageKeys.IS_COMING_FROM_ACCOUNT_MANAGEMENT);
                    setUserAccount(null);
                    setShowSuccess(false);
                },
                onError: (err) => {
                    const detail =
                        err.response?.data?.detail ??
                        'Unable to disconnect Social Account';
                    toastHelper.error(detail);
                },
            }
        );
    }, [disconnect, getItem, removeItem]);

    const connectTwitter = useCallback(() => {
        if (authUrl) {
            globalThis.location.href = authUrl;
        }
    }, [authUrl]);

    const connentAccount = useCallback(
        (selected: SocialPlatform['value']) => {
            setItem(StorageKeys.IS_COMING_FROM_ACCOUNT_MANAGEMENT, false);

            if (selected === Accounts.TWITTER) {
                connectTwitter();
            }
        },
        [connectTwitter, setItem]
    );

    useEffect(() => {
        const saved = getItem(StorageKeys.CONNECTED_ACCOUNT);
        if (saved) {
            setUserAccount(saved);
            setShowSuccess(true);
        }
    }, [getItem]);

    useEffect(() => {
        if (error) {
            toastHelper.error(
                error.response?.data?.detail ?? 'Failed to get Twitter Auth URL'
            );
        }
    }, [error]);

    useEffect(() => {
        if (data) {
            setAuthUrl(data.auth_url);
            setItem(StorageKeys.TWITTER_STATE, data.state);
            setItem(StorageKeys.CODE_VERIFIER, data.code_verifier);
        }
    }, [data, setItem]);

    return (
        <OnboardingLayout>
            <div className="flex items-center justify-center min-h-[calc(100vh-48px)] px-3 py-20 md:p-20 relative z-10">
                {showSuccess ? (
                    <AccountConnectedSuccess
                        connectedAccount={userAccount}
                        onAddAnotherAccount={handleOnAddAnotherAccount}
                        onDisconnect={handleDisconnect}
                        isLoading={isPending}
                    />
                ) : (
                    <SocialPlatforms
                        handleClick={connentAccount}
                        isGettingAuthUrl={isLoading}
                    />
                )}
            </div>
        </OnboardingLayout>
    );
};

export default SocialAccounts;
