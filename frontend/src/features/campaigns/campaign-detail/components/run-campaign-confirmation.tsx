import { useCallback, useMemo } from 'react';

import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { differenceInDays } from 'date-fns';

import { CampaignDetailResponse } from '../campaign-detail.types';
import { useRunCampaign } from '../api';
import { CustomButton } from '../../../../ui';
import { PagesRoutes } from '../../../../routes';
import { getPlatformIcon, QueryKeys } from '../../../../shared';
import { formatUTCDateInDDMMMYYYY } from '../../../../lib';
import toastHelper from '../../../../lib/tostify.helper';

import ConnectSocialAccount from '../../../../assets/images/pngs/connect-social-account.png';
import CalenderIcon from '../../../../assets/images/svgs/calender.svg?react';
import HeartIcon from '../../../../assets/images/svgs/heart-inside-box.svg';

interface RunCampaignConfirmationProps {
    data: CampaignDetailResponse;
    onClose?: () => void;
}

const RunCampaignConfirmation = ({
    data,
    onClose,
}: Readonly<RunCampaignConfirmationProps>) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { mutate: runCampaign, isPending } = useRunCampaign(data.campaign_id);

    const startDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(data.start_date),
        [data]
    );
    const endDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(data.end_date),
        [data]
    );

    const dayDifference = useMemo(() => {
        return differenceInDays(
            formatUTCDateInDDMMMYYYY(data.end_date),
            formatUTCDateInDDMMMYYYY(data.start_date)
        );
    }, [data]);

    const handleRunCampaign = useCallback(() => {
        runCampaign(
            {},
            {
                onSuccess: (response) => {
                    onClose?.();
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_CAMPAIGNS],
                    });
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_CAMPAIGN_DETAIL],
                    });

                    toastHelper.success(
                        response?.detail ?? 'Campaign run successfully'
                    );

                    navigate(PagesRoutes.CAMPAIGNS);
                },
                onError: (err) => {
                    const detail = err?.response?.data?.detail;
                    toastHelper.error(detail ?? 'Unable to run campaign');
                },
            }
        );
    }, [navigate, onClose, queryClient, runCampaign]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/5 backdrop-blur-md" />

            <div
                className="relative bg-white rounded-xl max-w-[469px] overflow-hidden"
                role="dialog"
                aria-modal="true"
            >
                <img
                    src={ConnectSocialAccount}
                    alt="Connect Social Account"
                    className="pointer-events-none"
                />
                <div className="py-3 px-4">
                    <h4 className="text-[#282828] text-[18px] font-medium leading-[160%] tracking-[0.15px]">
                        {data?.campaign_name}
                    </h4>
                    <p className="text-[#475467] text-[13px] leading-[143%] tracking-[0.17px] pb-5">
                        Review your campaign details. You can update posts and
                        dates anytime.
                    </p>
                    <div className="space-y-4 pb-4">
                        <div className="flex items-start gap-2">
                            <img src={HeartIcon} alt="heart" className="mt-1" />
                            <div className="space-y-1">
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Platform
                                </h6>
                                <p className="text-sm leading-5 text-[#697586] align-middle">
                                    <img
                                        src={getPlatformIcon(
                                            data.posts?.[0]?.platform ||
                                                'twitter'
                                        )}
                                        alt="platform"
                                        className="w-4 h-4 inline-block mb-1 mr-1"
                                    />
                                    X formally twitter
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-1 items-center justify-between">
                            <div className="grow basis-0 flex items-start gap-2">
                                <CalenderIcon className="text-[#4B5565] mt-[2px]" />
                                <div className="space-y-1">
                                    <h6 className="text-[#4B5565] font-medium text-sm">
                                        Starting Date
                                    </h6>
                                    <p className="text-sm leading-5 text-[#697586]">
                                        {startDate}
                                    </p>
                                </div>
                            </div>
                            <div className="grow basis-0 flex items-start gap-2">
                                <CalenderIcon className="text-[#4B5565] mt-[2px]" />
                                <div className="space-y-1">
                                    <h6 className="text-[#4B5565] font-medium text-sm">
                                        Ending Date
                                    </h6>
                                    <p className="text-sm leading-5 text-[#697586]">
                                        {endDate}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <hr></hr>
                    <p className="text-[#4B5565] text-sm leading-5 text-center mt-2">
                        Your overall campaign duration will last for{' '}
                        {dayDifference} day/s.
                    </p>
                    <div className="flex gap-4 justify-end items-center mt-6 mb-4">
                        <CustomButton
                            variant="outlineNoBorder"
                            onClick={() => onClose?.()}
                            className="grow"
                            disabled={isPending}
                        >
                            Cancel
                        </CustomButton>

                        <CustomButton
                            onClick={handleRunCampaign}
                            className="grow"
                            isSubmitting={isPending}
                        >
                            Confirm
                        </CustomButton>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RunCampaignConfirmation;
