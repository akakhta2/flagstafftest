import { useCallback, useMemo, useState } from 'react';

import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import { Chips, CustomButton, InputWithEmojiPicker } from '../../../../ui';
import { getPlatformIcon, QueryKeys } from '../../../../shared';
import { CampaignDetailResponse } from '../campaign-detail.types';
import { useReviseCampaign } from '../api';
import { PagesRoutes } from '../../../../routes';
import toastHelper from '../../../../lib/tostify.helper';

import AvatarIcon from '../../../../assets/images/svgs/avatar.svg';
import StarsIcon from '../../../../assets/images/svgs/stars.svg';
import UsersIcon from '../../../../assets/images/svgs/users.svg';
import HeartIcon from '../../../../assets/images/svgs/heart-inside-box.svg';
import ChatIcon from '../../../../assets/images/svgs/chat.svg';
import UserIcon from '../../../../assets/images/svgs/user.svg?react';
import CalenderIcon from '../../../../assets/images/svgs/calender.svg?react';
import { formatUTCDateInDDMMMYYYY } from '../../../../lib';

interface ReviseCampaignProps {
    data: CampaignDetailResponse;
    onClose?: () => void;
}

const ReviseCampaign = ({ data, onClose }: Readonly<ReviseCampaignProps>) => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const [reason, setReason] = useState('');

    const { mutate: reviseCampaign, isPending } = useReviseCampaign(
        data.campaign_id
    );

    const formattedStartDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(data?.start_date),
        [data]
    );
    const formattedEndDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(data?.end_date),
        [data]
    );

    const handleRejectCampaign = useCallback(() => {
        reviseCampaign(
            {
                comment: reason,
            },
            {
                onSuccess: (response) => {
                    toastHelper.success(
                        response?.detail ?? 'Campaign Reviewed'
                    );
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_CAMPAIGNS],
                    });
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_CAMPAIGN_DETAIL],
                    });
                    navigate(PagesRoutes.CAMPAIGNS);

                    onClose?.();
                },
                onError: (err) => {
                    const detail =
                        err?.response?.data?.detail ??
                        'Unable to Review Campaign';
                    toastHelper.error(detail);
                },
            }
        );
    }, [navigate, onClose, queryClient, reason, reviseCampaign]);

    return (
        <div>
            <p className="text-sm text-[#4B5565] leading-7 tracking-[0.1px] mb-2">
                Send request to revise campaign
            </p>
            <hr className="-mx-6 mb-2"></hr>
            <div className="bg-[#F8FAFC] p-6 rounded-lg mb-4">
                <div className="flex gap-2 justify-between items-center mb-4 flex-wrap">
                    <div>
                        <h3 className="font-medium text-[28px] text-[#263238] flex items-center gap-2">
                            {data?.campaign_name}{' '}
                            <span className="w-fit text-xs text-white rounded-full bg-[linear-gradient(to_right,#3944FF,#A448F9)] px-2 py-1 flex-shrink-0">
                                <img
                                    src={StarsIcon}
                                    alt="stars"
                                    className="mr-[2px] -mt-[3px] inline"
                                />{' '}
                                {''}
                                AI Suggested
                            </span>
                        </h3>
                    </div>
                </div>
                <div className="space-y-3">
                    <div className="bg-white p-3 rounded-xl">
                        <div className="flex items-start gap-2">
                            <div>
                                <UserIcon className="text-[#4B5565]" />
                            </div>
                            <div>
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Campaign goals
                                </h6>
                                <p className="text-sm leading-5 text-[#697586]">
                                    {data?.campaign_goal}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-3 rounded-xl">
                        <div className="flex items-start gap-2">
                            <div>
                                <img
                                    src={UsersIcon}
                                    alt="users"
                                    className="mt-[2px]"
                                />
                            </div>
                            <div className="space-y-2">
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Targeted Audience
                                </h6>
                                {data?.target_audience?.age?.length > 0 &&
                                    data?.target_audience?.age?.map((a) => (
                                        <Chips
                                            key={a}
                                            variant="default"
                                            value={`${a}Y`}
                                            className="mr-1"
                                        />
                                    ))}
                                {data?.target_audience.gender?.length > 0 &&
                                    data?.target_audience.gender.map((g) => (
                                        <Chips
                                            key={g}
                                            variant="default"
                                            value={g}
                                            className="mr-1"
                                        />
                                    ))}
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3 my-3">
                    <div className="bg-white p-3 rounded-xl grow">
                        <div className="flex items-start gap-2">
                            <div>
                                <img
                                    src={HeartIcon}
                                    alt="heart"
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Platform
                                </h6>
                                <p className="text-sm leading-5 text-[#697586] align-middle">
                                    <img
                                        src={getPlatformIcon('twitter')}
                                        alt="twitter"
                                        className="w-4 h-4 inline-block mb-[2px] mr-[1px]"
                                    />{' '}
                                    X Formally twitter
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-3 rounded-xl grow">
                        <div className="flex items-start gap-2">
                            <div>
                                <CalenderIcon className="text-[#4B5565] mt-[2px]" />
                            </div>
                            <div>
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Duration
                                </h6>
                                <p className="text-sm leading-5 text-[#697586]">
                                    {formattedStartDate} - {formattedEndDate}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3 my-3">
                    <div className="bg-white p-3 rounded-xl grow max-w-[192.99px]">
                        <div className="flex items-start gap-2">
                            <div>
                                <img
                                    src={ChatIcon}
                                    alt="chat"
                                    className="mt-[2px]"
                                />
                            </div>
                            <div>
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Post Count
                                </h6>
                                <p className="text-sm leading-5 text-[#697586]">
                                    {data?.total_posts}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <h4 className="text-[#263238] font-medium text-base mb-4">
                Add Comment:
            </h4>
            <div className="flex gap-2">
                <div>
                    <img
                        src={AvatarIcon}
                        alt="account profile pic"
                        className="w-10 h-10 rounded-full"
                    />
                </div>
                <div className="grow">
                    <InputWithEmojiPicker
                        reason={reason}
                        onReasonChange={setReason}
                    />
                </div>
            </div>
            <div className="flex gap-4 justify-end items-center my-4">
                <CustomButton
                    variant="outline"
                    onClick={() => onClose?.()}
                    className="grow"
                    disabled={isPending}
                >
                    Back
                </CustomButton>

                <CustomButton
                    onClick={handleRejectCampaign}
                    className="grow"
                    isSubmitting={isPending}
                >
                    Submit
                </CustomButton>
            </div>
        </div>
    );
};

export default ReviseCampaign;
