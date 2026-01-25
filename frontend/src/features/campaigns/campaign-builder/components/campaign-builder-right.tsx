import { useCallback, useMemo } from 'react';

import { useNavigate } from 'react-router-dom';

import { useCampaignContext } from '../../providers/campaign-builder-context';
import { Chips, CustomButton, SkeletonLoader } from '../../../../ui';
import { getPlatformIcon } from '../../../../shared';
import { useCreateCampaign } from '../api';
import { SocialAccountService } from '../../../../services';
import { formatUTCDateInDDMMMYYYY } from '../../../../lib';
import { PagesRoutes } from '../../../../routes';
import toastHelper from '../../../../lib/tostify.helper';

import StarsIcon from '../../../../assets/images/svgs/stars.svg';
import UsersIcon from '../../../../assets/images/svgs/users.svg';
import HeartIcon from '../../../../assets/images/svgs/heart-inside-box.svg';
import ChatIcon from '../../../../assets/images/svgs/chat.svg';
import UserIcon from '../../../../assets/images/svgs/user.svg?react';
import CalenderIcon from '../../../../assets/images/svgs/calender.svg?react';

export const CampaignBuilderRight = () => {
    const navigate = useNavigate();

    const {
        onUseThisCampaign,
        campaignGoal,
        campaignName,
        summary,
        numPosts,
        startDate,
        endDate,
        gender,
        age,
        suggestedStructure,
    } = useCampaignContext();

    const { mutate, isPending } = useCreateCampaign();

    const formattedStartDate = useMemo(
        () =>
            formatUTCDateInDDMMMYYYY(suggestedStructure?.duration?.start_date),
        [suggestedStructure?.duration?.start_date]
    );
    const formattedEndDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(suggestedStructure?.duration?.end_date),
        [suggestedStructure?.duration?.end_date]
    );

    const onCreateCampaign = useCallback(() => {
        toastHelper.info('Sit Tight! we are generating your content');
        const isAllAgeSelected = age?.includes('all') || age?.includes('All');
        const isAllGenderSelected =
            gender?.includes('all') || gender?.includes('All');

        mutate(
            {
                goal: campaignGoal,
                name: campaignName,
                account_id: SocialAccountService.getSelectedAccount()?.id,
                summary: summary,
                post_count: numPosts,
                start_date: startDate,
                end_date: endDate,
                targeted_audience: {
                    age: isAllAgeSelected ? ['all'] : age,
                    gender: isAllGenderSelected ? ['all'] : gender,
                },
            },
            {
                onSuccess: (response) => {
                    toastHelper.success(response.detail);
                    navigate(
                        `${PagesRoutes.CAMPAIGN_DETAIL}/${response.campaign.id}?name=${response.campaign.name}`
                    );
                },
                onError: (err) => {
                    const detail =
                        err?.response?.data?.detail ??
                        'Unable to create campaign, please try again.';
                    toastHelper.error(detail);
                },
            }
        );
    }, [
        age,
        campaignGoal,
        campaignName,
        endDate,
        gender,
        mutate,
        navigate,
        numPosts,
        startDate,
        summary,
    ]);

    const shouldCreateCampaignButtonDisabled =
        isPending ||
        !campaignGoal ||
        !campaignName ||
        !startDate ||
        !endDate ||
        !numPosts ||
        !gender.length ||
        !age.length ||
        numPosts < 1;

    return (
        <div className="h-full flex flex-col py-4">
            <h2 className="text-[22px] font-medium text-[#263238]">
                Ai Suggested Campaign
            </h2>
            <p className="text-[#4B5565] font-medium text-base tracking-[0.15px]">
                Suggested Campaign Structure for Flagstaff Social AI
            </p>
            <div
                className={`rounded-3xl p-8 mt-6 shadow-[0px_0px_25px_1px_rgba(33,50,113,0.08)] max-w-[530px] ${suggestedStructure ? 'bg-[#F6F6FE]' : 'bg-white'}`}
            >
                {suggestedStructure ? (
                    <>
                        <div className="flex gap-2 justify-between items-center mb-4 flex-wrap">
                            <div>
                                <h3 className="font-medium text-[28px] text-[#263238] flex items-center gap-2">
                                    {suggestedStructure?.name}{' '}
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
                            <div>
                                <button onClick={onUseThisCampaign}>
                                    <p className="text-[#3C4194] underline">
                                        Use this campaign
                                    </p>
                                </button>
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
                                            {suggestedStructure?.goal}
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
                                        {suggestedStructure?.targeted_audience
                                            ?.age?.length > 0 &&
                                            suggestedStructure?.targeted_audience?.age.map(
                                                (a) => (
                                                    <Chips
                                                        key={a}
                                                        variant="default"
                                                        value={`${a}Y`}
                                                        className="mr-1"
                                                    />
                                                )
                                            )}
                                        {suggestedStructure?.targeted_audience
                                            ?.gender?.length > 0 &&
                                            suggestedStructure?.targeted_audience?.gender.map(
                                                (g) => (
                                                    <Chips
                                                        key={g}
                                                        variant="default"
                                                        value={g}
                                                        className="mr-1"
                                                    />
                                                )
                                            )}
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
                                            {formattedStartDate} -{' '}
                                            {formattedEndDate}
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
                                            {suggestedStructure?.post_count}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <SkeletonLoader
                        variant="text"
                        rounded={false}
                        className="mt-2 flex-1 px-7"
                    />
                )}
            </div>
            <div className="mt-5 lg:mt-auto flex gap-2 justify-end">
                <div className="flex gap-3">
                    <CustomButton
                        variant="outlineNoBorder"
                        className="font-normal"
                        disabled={isPending}
                        onClick={() => {}}
                    >
                        Cancel
                    </CustomButton>
                    <CustomButton
                        onClick={onCreateCampaign}
                        disabled={shouldCreateCampaignButtonDisabled}
                        isSubmitting={isPending}
                    >
                        Create
                    </CustomButton>
                </div>
            </div>
        </div>
    );
};
