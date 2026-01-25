import { memo, useCallback, useMemo } from 'react';

import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

import { useScheduler } from '../providers/scheduler-context';
import { formatUTCDate, formatUTCDateInDDMMMYYYY } from '../../../lib';
import { PagesRoutes } from '../../../routes';
import { SchedulerEvent } from '../scheduler.types';

import CloseIcon from '../../../assets/images/svgs/close-black.svg';
import AvatarIcon from '../../../assets/images/svgs/avatar.svg';
import CalenderIcon from '../../../assets/images/svgs/calender.svg';
import ArrowUpRight from '../../../assets/images/svgs/arrow-up-right.svg';

interface CampaignDetailsProps {
    campaign: SchedulerEvent;
}

interface PostDetailsProps {
    post: SchedulerEvent;
}

const CampaignDetails = ({ campaign }: Readonly<CampaignDetailsProps>) => {
    const navigate = useNavigate();
    const { setOpenModal, selectedEvent } = useScheduler();

    const startDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(campaign?.originalStart),
        [campaign]
    );
    const endDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(campaign?.originalEnd),
        [campaign]
    );

    const onCardClick = useCallback(() => {
        setOpenModal(false);
        navigate(
            `${PagesRoutes.CAMPAIGN_DETAIL}/${selectedEvent.id}?name=${selectedEvent.name}`
        );
    }, [navigate, selectedEvent, setOpenModal]);

    return (
        <div className="rounded-xl px-3 py-4 bg-[#f1f1f1] flex flex-col h-full cursor-pointer">
            <div className="flex gap-1 justify-between items-center">
                <div className="flex gap-1 items-center">
                    <h6 className="text-base leading-5 text-[#263238]">
                        {campaign?.name}
                    </h6>
                </div>
                <div>
                    <button onClick={onCardClick}>
                        <img
                            src={ArrowUpRight}
                            alt="detail icon"
                            className="w-3"
                        />
                    </button>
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
            <hr></hr>
            <div className="flex gap-1 justify-between items-center mt-3">
                <div className="flex gap-1 items-center">
                    <div>
                        <img
                            src={campaign?.account_image || AvatarIcon}
                            alt="account profile pic"
                            className="w-6 h-6 rounded-full"
                        />
                    </div>
                    <div>
                        <h6 className="text-sm leading-5 text-[#263238]">
                            {campaign?.account}
                        </h6>
                    </div>
                </div>
                <div>
                    <span className="leading-5 text-xs text-[#919DAE]">
                        {format(startDate, 'd MMM yyyy - h aa')}
                    </span>
                </div>
            </div>
        </div>
    );
};

const MemoCampaignDetails = memo(CampaignDetails);

const PostDetails = ({ post }: Readonly<PostDetailsProps>) => {
    const scheduledDate = useMemo(
        () => formatUTCDate(post?.scheduled_time),
        [post]
    );

    return (
        <div className="p-6 bg-white rounded-3xl">
            <div className="flex gap-1 justify-between items-center">
                <div className="flex gap-1 items-center">
                    <div>
                        <img
                            src={post?.account_image || AvatarIcon}
                            alt="account profile pic"
                            className="w-10 h-10 rounded-full"
                        />
                    </div>
                    <div>
                        <h6 className="text-sm leading-5 text-[#263238]">
                            {post?.account}{' '}
                            <span className="leading-5 text-xs text-[#919DAE] ml-1">
                                {post?.social_username} {scheduledDate}
                            </span>
                        </h6>
                    </div>
                </div>
            </div>
            <p className="text-sm text-[#4E4E5B] mt-2 flex-1 px-7">
                {post?.content}
            </p>
            {Array.isArray(post?.media_files) &&
                post?.media_files.length > 0 && (
                    <div
                        className={`
            grid gap-1 mt-4
            ${post?.media_files.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}
        `}
                    >
                        {post?.media_files.map((media, index) => {
                            const isLastOdd =
                                post?.media_files.length % 2 !== 0 &&
                                index === post?.media_files.length - 1;

                            return (
                                <div
                                    key={media.id}
                                    className={`
                        relative overflow-hidden rounded-lg
                        ${isLastOdd ? 'col-span-2' : ''}
                    `}
                                >
                                    <img
                                        src={media.url}
                                        alt={`${media.id} media`}
                                        className="w-full h-[200px] pointer-events-none"
                                    />
                                </div>
                            );
                        })}
                    </div>
                )}
        </div>
    );
};

export const MemoPostDetails = memo(PostDetails);

export const SchedulerEventModal = () => {
    const { openModal, setOpenModal, selectedEvent, setSelectedEvent } =
        useScheduler();

    const handleOnClose = useCallback(() => {
        setOpenModal(false);
        setSelectedEvent(null);
    }, [setOpenModal, setSelectedEvent]);

    if (!openModal) return null;

    return (
        <div className="fixed inset-0 bg-black/15 flex items-center justify-center z-10">
            <div
                className="bg-[#f9f9f9]
  p-6 rounded-lg w-[468px]"
            >
                <div className="flex items-center justify-between mb-3">
                    <h2
                        id="modal-title"
                        className="text-[22px] font-medium text-[#000000DE] leading-[124%] tracking-[0.25px]"
                    >
                        Scheduled {selectedEvent?.type}
                    </h2>
                    <button
                        onClick={handleOnClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <img src={CloseIcon} alt="Close" />
                    </button>
                </div>
                {selectedEvent?.type === 'post' ? (
                    <MemoPostDetails post={selectedEvent} />
                ) : (
                    <MemoCampaignDetails campaign={selectedEvent} />
                )}
            </div>
        </div>
    );
};
