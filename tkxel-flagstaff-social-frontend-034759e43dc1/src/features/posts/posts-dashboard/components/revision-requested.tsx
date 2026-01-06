import { useCallback } from 'react';

import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

import { PagesRoutes } from '../../../../routes';
import { Post } from '../../posts.types';
import { CustomButton } from '../../../../ui';
import { getRoleLabel } from '../../../../lib';

import AvatarIcon from '../../../../assets/images/svgs/avatar.svg';
import PencilIcon from '../../../../assets/images/svgs/pencil.svg';

interface RevisionRequestedProps {
    canDoRequestRevision: boolean;
    post: Post;
}

const RevisionRequested = ({
    canDoRequestRevision,
    post,
}: Readonly<RevisionRequestedProps>) => {
    const navigate = useNavigate();

    const onRefinePost = useCallback(() => {
        if (!post?.playground_session_id) return;
        navigate(
            `${PagesRoutes.UPDATE_POST}/${post?.playground_session_id}/tweet/${post?.id}`
        );
    }, [navigate, post]);

    return (
        <div className="flex flex-col gap-4 justify-between pb-10 min-h-[calc(100vh-100px)]">
            <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                    <div>
                        <h6 className="font-medium text-[18px] text-[#263238]">
                            {post?.title}
                        </h6>
                    </div>
                </div>
                <div className="flex gap-3 items-center mb-2">
                    <div>
                        <img
                            src={post?.account_image || AvatarIcon}
                            alt="account profile pic"
                            className="w-8 h-8 rounded-full"
                        />
                    </div>
                    <div>
                        <h6 className="text-base font-medium text-[#282828]">
                            {post.account_name}
                        </h6>
                    </div>
                </div>
                <p className="text-[#4B5565] text-sm">{post?.content}</p>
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
                {canDoRequestRevision && (
                    <div className="flex gap-4 justify-end items-center my-4">
                        <CustomButton
                            variant="outline"
                            onClick={onRefinePost}
                            className="grow"
                            prefixIcon={
                                <img src={PencilIcon} alt="pencil icon" />
                            }
                        >
                            Refine Post
                        </CustomButton>
                    </div>
                )}
            </div>
            <div className="border-t border-[#EBEBEB] py-3">
                <div className="flex gap-3 mb-2">
                    <div className="flex-shrink-0">
                        <img
                            src={
                                post.reviewer_details?.account_image ??
                                AvatarIcon
                            }
                            alt="admin profile pic"
                            className="w-8 h-8 rounded-full"
                        />
                    </div>
                    <div className="bg-[#F4F4F4] p-[6px] rounded-lg grow">
                        <div className="flex justify-between gap-2 mb-1">
                            <h3 className="text-sm font-medium text-[#282828] ">
                                {post.reviewer_details?.account_name}
                            </h3>
                            {post?.comment_time && (
                                <div>
                                    <span className="text-[#4B5565] text-[13px]">
                                        {formatDistanceToNow(
                                            new Date(post.comment_time),
                                            {
                                                addSuffix: true,
                                            }
                                        )}
                                    </span>
                                </div>
                            )}
                        </div>
                        <h6 className="text-xs text-[#4E4E5B] mb-3">
                            {getRoleLabel(post?.reviewer_details?.role)}
                        </h6>
                        <p className="text-[#4E4E5B] text-sm">
                            {post?.review_comment}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RevisionRequested;
