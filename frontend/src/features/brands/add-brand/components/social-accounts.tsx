import { useCallback, useEffect, useState } from 'react';

import clsx from 'clsx';

import {
    Accounts,
    IconMap,
    SocialPlatform,
    StorageKeys,
    useGetSocialPlatforms,
    useGetTwitterAuthUrl,
    useStorage,
} from '../../../../shared';
import { CustomButton, Loader } from '../../../../ui';
import toastHelper from '../../../../lib/tostify.helper';

interface BrandDetailsFormProps {
    onContinue?: (data: {}) => void;
    onCancel?: () => void;
    onBack?: () => void;
}

export const SocialAccounts = ({
    onContinue,
    onCancel,
    onBack,
}: Readonly<BrandDetailsFormProps>) => {
    const { setItem } = useStorage();

    const [authUrl, setAuthUrl] = useState<string>(undefined);
    const [selected, setSelected] =
        useState<SocialPlatform['value']>('twitter');

    const {
        data = [],
        isLoading,
        isFetching,
        error,
        isError,
    } = useGetSocialPlatforms();

    const {
        data: authUrlData,
        isLoading: isLoadingAuthUrl,
        error: authUrlError,
    } = useGetTwitterAuthUrl();

    const connectTwitter = useCallback(() => {
        if (authUrl) {
            globalThis.location.href = authUrl;
        }
    }, [authUrl]);

    const handleClick = useCallback(
        (selected: SocialPlatform['value']) => {
            setItem(StorageKeys.IS_COMING_FROM_ACCOUNT_MANAGEMENT, false);
            if (selected === Accounts.TWITTER) {
                connectTwitter();
            }
        },
        [connectTwitter, setItem]
    );

    useEffect(() => {
        if (isError && error) {
            const detail =
                error?.response?.data?.detail ??
                'Unable to get Social Platforms';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    useEffect(() => {
        if (authUrlError) {
            toastHelper.error(
                authUrlError.response?.data?.detail ??
                    'Failed to get Twitter Auth URL'
            );
        }
    }, [authUrlError]);

    useEffect(() => {
        if (authUrlData) {
            setAuthUrl(authUrlData.auth_url);
            setItem(StorageKeys.TWITTER_STATE, authUrlData.state);
            setItem(StorageKeys.CODE_VERIFIER, authUrlData.code_verifier);
        }
    }, [authUrlData, setItem]);

    if (isLoading || isFetching || isLoadingAuthUrl) {
        return (
            <div className="flex items-center justify-center">
                <Loader message="Loading Social Platforms" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {!error &&
                !isLoading &&
                data?.length > 0 &&
                data.map((platform) => (
                    <button
                        key={platform.value}
                        onClick={() => handleClick(platform.value)}
                        className="w-full"
                        type="button"
                    >
                        <div
                            className={clsx(
                                'flex items-center justify-between p-3 rounded-lg transition-all select-none',
                                platform.is_enabled
                                    ? 'cursor-pointer bg-white  hover:border-[#3C4194]'
                                    : 'cursor-not-allowed'
                            )}
                        >
                            <div
                                className={`flex items-center gap-2 ${platform.is_enabled ? 'opacity-100' : 'opacity-50'}`}
                            >
                                <img
                                    src={IconMap[platform.value]}
                                    alt={platform.label}
                                    className="w-6 h-6"
                                />
                                <p className="text-[18px] font-medium text-[#5E5E5E]">
                                    {platform.label}
                                </p>
                            </div>

                            {platform.is_enabled ? (
                                <label className="flex items-center cursor-pointer relative">
                                    <input
                                        type="radio"
                                        name="social-platform"
                                        value={platform.value}
                                        checked={selected === platform.value}
                                        onChange={() =>
                                            setSelected(platform.value)
                                        }
                                        className="absolute opacity-0 pointer-events-none"
                                    />
                                    <span
                                        className={clsx(
                                            'flex items-center justify-center w-4 h-4 rounded-full border-2',
                                            selected === platform.value
                                                ? 'border-[#3C4194]'
                                                : 'border-[#00000099]'
                                        )}
                                    >
                                        {selected === platform.value && (
                                            <span className="w-2 h-2 bg-[#3C4194] rounded-full" />
                                        )}
                                    </span>
                                </label>
                            ) : (
                                <span className="text-xs px-[7px] py-1 rounded-full bg-white text-[#000000DE] leading-[18px] tracking-[0.16px]">
                                    coming soon
                                </span>
                            )}
                        </div>
                    </button>
                ))}
            <div className="flex items-center justify-between">
                <div>
                    <CustomButton
                        variant="outlineNoBorder"
                        onClick={onCancel}
                        className="text-sm font-medium text-gray-700"
                    >
                        Cancel
                    </CustomButton>
                </div>
                <div className="flex justify-end items-center gap-4">
                    <CustomButton
                        variant="outlineNoBorder"
                        onClick={onBack}
                        className="text-sm font-medium text-gray-700"
                    >
                        Previous
                    </CustomButton>
                    <CustomButton
                        onClick={() => onContinue({})}
                        variant="primary"
                        className="text-sm font-medium text-gray-700"
                    >
                        Continue
                    </CustomButton>
                </div>
            </div>
        </div>
    );
};
