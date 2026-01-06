import { format } from 'date-fns';

import { ActionMenu, Chips } from '../../../../ui';

import { Campaign } from '../campaigns-dashboard.types';

import AvatarIcon from '../../../../assets/images/svgs/avatar.svg';
import CalenderIcon from '../../../../assets/images/svgs/calender.svg';
import {
    getStatusChipsLabel,
    getStatusChipsVarient,
} from '../../campaigns.constants';
import { useMemo } from 'react';
import { formatUTCDateInDDMMMYYYY } from '../../../../lib';
import toastHelper from '../../../../lib/tostify.helper';

interface CampaignCardProps {
    campaign: Campaign;
    onCardClick?: (campaign: Campaign) => void;
}

export const CampaignCard = ({
    campaign,
    onCardClick,
}: Readonly<CampaignCardProps>) => {
    const startDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(campaign?.start_date),
        [campaign]
    );
    const endDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(campaign?.end_date),
        [campaign]
    );

    return (
        <div
            className="rounded-xl px-3 py-4 bg-white flex flex-col h-full cursor-pointer"
            onClick={() => onCardClick(campaign)}
        >
            <div className="flex gap-1 justify-between items-center">
                <div className="flex gap-1 items-center">
                    <h6 className="text-base leading-5 text-[#263238]">
                        {campaign?.name}
                    </h6>
                </div>
                <div>
                    <ActionMenu
                        buttonStyle="px-1 py-1"
                        items={[
                            {
                                label: 'Duplicate Campaign',
                                onClick: (e) => {
                                    toastHelper.info('Coming soon');
                                    e.stopPropagation();
                                },
                                isAvailableAction: true,
                            },
                        ]}
                    />
                </div>
            </div>
            <p
                className="text-sm text-[#4B5565] leading-5 text-left my-3 truncate-text"
                title={campaign?.goal}
            >
                {campaign?.goal}
            </p>
            <div className="flex gap-1 justify-between items-center">
                <div className="flex gap-1 items-center">
                    <div>
                        <img src={CalenderIcon} alt="calender" />
                    </div>
                    <div>
                        <h6 className="text-[#263238] text-xs leading-5">
                            {startDate} - {endDate}
                        </h6>
                    </div>
                </div>
                <div>
                    <h6 className="text-[#263238] text-xs leading-5">
                        Posts {campaign?.number_of_posts ?? 0}
                    </h6>
                </div>
            </div>
            <div className="flex gap-1 justify-between items-center my-3">
                <div>
                    <Chips
                        value={getStatusChipsLabel(campaign?.status) ?? 'N/A'}
                        variant={getStatusChipsVarient(campaign?.status)}
                    />
                </div>
                {
                    <div>
                        <p
                            className="text-[#263238] text-sm before:content-[''] before:inline-block before:bg-orange-500 
    before:rounded-full before:h-[6px] before:w-[6px]
    before:mr-1 before:mb-[2px]"
                        >
                            {campaign.comment_count ?? 0}{' '}
                            {campaign?.comment_count &&
                            campaign?.comment_count > 1
                                ? 'Comments'
                                : 'Comment'}
                        </p>
                    </div>
                }
            </div>
            <hr></hr>
            <div className="flex gap-1 justify-between items-center mt-3">
                <div className="flex gap-1 items-center">
                    <div>
                        <img
                            src={campaign?.profile_image || AvatarIcon}
                            alt="account profile pic"
                            className="w-6 h-6 rounded-full"
                        />
                    </div>
                    <div>
                        <h6 className="text-sm leading-5 text-[#263238]">
                            {campaign?.account_name}
                        </h6>
                    </div>
                </div>
                <div>
                    <span className="leading-5 text-xs text-[#919DAE]">
                        {format(campaign?.created_at, 'd MMM yyyy - h aa')}
                    </span>
                </div>
            </div>
        </div>
    );
};
