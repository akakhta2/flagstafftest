import { memo, useCallback, useMemo } from 'react';

import { useNavigate } from 'react-router-dom';

import { CampaignDetailResponse } from '../campaign-detail.types';
import { Chips, CustomButton } from '../../../../ui';
import { PagesRoutes } from '../../../../routes';
import {
    getStatusChipsLabel,
    getStatusChipsVarient,
    PostStatus,
    ProfileRoleLabels,
    StorageKeys,
    useStorage,
} from '../../../../shared';
import toastHelper from '../../../../lib/tostify.helper';
import { formatUTCDate } from '../../../../lib';
import { CampaignsStatus } from '../../campaigns.types';

import StarsIcon from '../../../../assets/images/svgs/stars.svg';
import ClockIcon from '../../../../assets/images/svgs/clock.svg';
import AttachmentIcon from '../../../../assets/images/svgs/attachment-icon.svg';
import ArrowUpRightIcon from '../../../../assets/images/svgs/arrow-up-right-with-bg.svg';
import PlusIcon from '../../../../assets/images/svgs/plus.svg';

interface PostCardProps {
    post: CampaignDetailResponse['posts'][0];
    index: number;
    totalPosts: number;
    id: number;
    campaignName: string;
}

const PostCard = ({
    post,
    index,
    totalPosts,
    id,
    campaignName,
}: Readonly<PostCardProps>) => {
    const navigate = useNavigate();
    const { getItem } = useStorage();

    const scheduledTime = useMemo(() => {
        return formatUTCDate(post?.scheduled_time);
    }, [post]);

    const handleEditButtonClick = useCallback(() => {
        if (post?.playground_session_id && post?.post_id) {
            navigate(
                `${PagesRoutes.UPDATE_POST}/${post?.playground_session_id}/tweet/${post?.post_id}?isComingFromCampaign=true&campaignId=${id}&campaignName=${campaignName}`
            );
        } else {
            toastHelper.error(
                'Unable to edit post, Session Id or Tweet Id is missing'
            );
        }
    }, [campaignName, id, navigate, post]);

    const role = getItem(StorageKeys.USER_ROLE);

    return (
        <div className="bg-white rounded-xl px-6 py-4">
            <div className="flex gap-2 justify-between items-center">
                <h6 className="text-[#4B5565] text-xs leading-5">
                    Post {index + 1} out of {totalPosts}
                    <span className="ml-2 w-fit text-xs text-white rounded-full bg-[linear-gradient(to_right,#3944FF,#A448F9)] px-1 py-[2px]">
                        <img
                            src={StarsIcon}
                            alt="stars"
                            className="-mt-[3px] inline"
                        />
                    </span>
                </h6>
                <div className="flex-shrink-0">
                    <Chips
                        value={getStatusChipsLabel(post?.status) ?? 'N/A'}
                        variant={getStatusChipsVarient(post?.status)}
                    />
                </div>
            </div>

            <p className="text-[#263238] text-sm whitespace-pre-line mt-1">
                {post.content}
            </p>
            <div className="flex gap-2 justify-between items-center mt-4">
                <div className="flex gap-2 items-center">
                    <div>
                        <img src={ClockIcon} alt="calender" />
                    </div>
                    <div>
                        <p className="text-[#4B5565] text-xs leading-5 mt-[2px]">
                            Scheduled at:{' '}
                            <span className="font-medium">{scheduledTime}</span>
                        </p>
                    </div>
                    <div>
                        <span className="py-[2px] px-2 bg-[#F8F8F8] text-[#4B5565] text-xs leading-5 rounded-full">
                            <img
                                src={AttachmentIcon}
                                alt="attachment icon"
                                className="mr-1 inline-block mb-1"
                            />
                            {post?.attachments_count ?? 0} Attachments
                        </span>
                    </div>
                </div>
                {role !== ProfileRoleLabels.VIEW_ONLY &&
                    post.status !== PostStatus.POSTED && (
                        <div>
                            <button onClick={handleEditButtonClick}>
                                <img src={ArrowUpRightIcon} alt="stars" />
                            </button>
                        </div>
                    )}
            </div>
        </div>
    );
};
const MemoPostCard = memo(PostCard);

interface PostsProps {
    posts: CampaignDetailResponse['posts'];
    totalPostsCount: number;
    campaignId: number;
    name: string;
    campaignStatus: CampaignsStatus;
}

const Posts = ({
    posts,
    totalPostsCount,
    campaignId,
    name,
    campaignStatus,
}: Readonly<PostsProps>) => {
    const navigate = useNavigate();
    const { getItem } = useStorage();

    const handleAddPost = useCallback(() => {
        if (campaignId) {
            navigate(
                `${PagesRoutes.CREATE_POST}?isComingFromCampaign=true&campaignId=${campaignId}&campaignName=${name}`
            );
        } else {
            toastHelper.error('Unable to add post, Campaign Id is missing');
        }
    }, [campaignId, name, navigate]);

    const role = getItem(StorageKeys.USER_ROLE);

    return (
        <div className="grow w-full lg:w-8/12 z-10 relative lg:min-h-[calc(100vh-120px)] overflow-auto">
            <div className="flex justify-between gap-2 items-center mb-4">
                <div>
                    <h2 className="font-medium text-[22px] text-[#212121]">
                        Generated Post Content
                    </h2>
                    <h6 className="text-sm text-[#4B5565]">
                        Below is your campaign post that has been generated by
                        AI
                    </h6>
                </div>
                {role !== ProfileRoleLabels.VIEW_ONLY &&
                    campaignStatus !== CampaignsStatus.PUBLISHED && (
                        <div>
                            <CustomButton
                                variant="whiteBg"
                                onClick={handleAddPost}
                                prefixIcon={<img src={PlusIcon} alt="plus" />}
                            >
                                Add Post
                            </CustomButton>
                        </div>
                    )}
            </div>

            <div className="space-y-2">
                {posts.map((p, i) => (
                    <MemoPostCard
                        key={p.post_id}
                        post={p}
                        index={i}
                        totalPosts={totalPostsCount}
                        id={campaignId}
                        campaignName={name}
                    />
                ))}
            </div>
        </div>
    );
};

export const MemoPosts = memo(Posts);
