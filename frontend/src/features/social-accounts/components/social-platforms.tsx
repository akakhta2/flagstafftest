import { useEffect, useState } from 'react';

import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

import LOGO from '../../../assets/images/svgs/logo.svg';
import { CustomButton, Loader } from '../../../ui';

import toastHelper from '../../../lib/tostify.helper';
import {
    IconMap,
    SocialPlatform,
    useGetSocialPlatforms,
} from '../../../shared';
import { PagesRoutes } from '../../../routes';

interface SocialPlatformsProps {
    handleClick: (platform: SocialPlatform['value']) => void;
    isGettingAuthUrl: boolean;
}

export const SocialPlatforms = ({
    handleClick,
    isGettingAuthUrl,
}: Readonly<SocialPlatformsProps>) => {
    const { data = [], isLoading, error } = useGetSocialPlatforms();
    const navigate = useNavigate();
    const [selected, setSelected] =
        useState<SocialPlatform['value']>('twitter');

    const skipNow = () => {
        navigate(PagesRoutes.HOME);
    };

    useEffect(() => {
        if (error) {
            toastHelper.error(
                error.response?.data?.detail ?? 'Failed to load Social Accounts'
            );
        }
    }, [error]);

    return (
        <div className="flex flex-col items-center justify-center md:min-w-[425px]">
            <img src={LOGO} alt="logo" className="mb-2" />
            <h3 className="text-[22px] text-[#000000DE] leading-[124%] tracking-[0.25px] font-medium mb-2">
                Let’s connect your Social accounts
            </h3>
            <h6 className="text-sm text-[#00000099] tracking-[0.17px] leading-[143%] mb-6 md:max-w-[410px] text-center">
                Pick social platform to connect with flagstaff social.
            </h6>

            <div className="flex flex-col gap-4 w-full">
                {(isLoading || isGettingAuthUrl) && <Loader />}
                {!error &&
                    !isLoading &&
                    !isGettingAuthUrl &&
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
                                            checked={
                                                selected === platform.value
                                            }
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
            </div>

            <CustomButton
                onClick={skipNow}
                disabled={isLoading || isGettingAuthUrl}
                variant="secondary"
                className="w-full mt-10"
            >
                Skip for now
            </CustomButton>
        </div>
    );
};
