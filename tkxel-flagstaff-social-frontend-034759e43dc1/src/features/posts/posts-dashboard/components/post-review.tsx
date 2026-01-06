import { useCallback, useState } from 'react';

import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';

import { CustomButton, InputWithEmojiPicker } from '../../../../ui';
import { Post } from '../../posts.types';
import { useProcessPost } from '../api';
import {
    ProcessPostAction,
    ProcessPostPayload,
} from '../posts-dashboard.types';
import { QueryKeys } from '../../../../shared';
import toastHelper from '../../../../lib/tostify.helper';

import AvatarIcon from '../../../../assets/images/svgs/avatar.svg';

interface PostReviewProps {
    canPerformReview: boolean;
    post: Post;
    onClose?: () => void;
}

const PostReview = ({
    post,
    onClose,
    canPerformReview,
}: Readonly<PostReviewProps>) => {
    const queryClient = useQueryClient();

    const [reason, setReason] = useState('');
    const [shouldAddReason, setShouldAddReason] = useState(false);
    const [selectedAction, setSelectedAction] = useState<ProcessPostAction>();

    const { mutate: mutateProcessPost, isPending } = useProcessPost(post.id);

    const processRequest = useCallback(
        (action: ProcessPostAction) => {
            setSelectedAction(action);
            let payload: ProcessPostPayload;
            if (action === 'revision') {
                payload = {
                    action,
                    comment: reason,
                };
            } else {
                payload = {
                    action,
                };
            }
            mutateProcessPost(payload, {
                onSuccess: (res) => {
                    toastHelper.success(res?.message ?? 'Post Reviewed');
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_POSTS],
                    });
                    onClose?.();
                },
                onError: (error) => {
                    const detail =
                        error?.response?.data?.detail ??
                        'Unable to Process Post';
                    toastHelper.error(detail);
                },
            });
        },
        [mutateProcessPost, reason, queryClient, onClose]
    );

    return (
        <div>
            {canPerformReview && (
                <p className="text-sm text-[#4B5565] leading-7 tracking-[0.1px] mb-4">
                    Do you want to approve this post?
                </p>
            )}
            <hr className="-mx-6"></hr>
            <div className="m-4 p-3 shadow-[0px_0px_16px_0px_#00000021] rounded-[18px]">
                <div className="flex items-center justify-between gap-2 mb-4">
                    <div>
                        <h6 className="font-medium text-base text-[#263238]">
                            {post?.title}
                        </h6>
                    </div>
                    {post?.scheduled_time && (
                        <div>
                            <p className="text-[#4B5565] text-sm leading-5">
                                Scheduled at{' '}
                                {format(post.scheduled_time, 'h:mm a')}
                            </p>
                        </div>
                    )}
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
                            {post?.account_name}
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
            </div>
            {shouldAddReason ? (
                <>
                    <h4 className="text-[#263238] font-medium text-base mb-4">
                        Add Reason:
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
                            onClick={() => setShouldAddReason(false)}
                            className="grow"
                            disabled={isPending}
                        >
                            Back
                        </CustomButton>

                        <CustomButton
                            onClick={() => processRequest('revision')}
                            className="grow"
                            disabled={isPending}
                            isSubmitting={isPending}
                        >
                            Submit
                        </CustomButton>
                    </div>
                </>
            ) : (
                <>
                    {canPerformReview && (
                        <>
                            <div className="flex gap-4 justify-end items-center my-4">
                                <CustomButton
                                    variant="danger"
                                    onClick={() => processRequest('reject')}
                                    className="grow"
                                    disabled={isPending}
                                    isSubmitting={
                                        isPending && selectedAction === 'reject'
                                    }
                                >
                                    Reject
                                </CustomButton>

                                <CustomButton
                                    onClick={() => processRequest('accept')}
                                    className="grow"
                                    disabled={isPending}
                                    isSubmitting={
                                        isPending && selectedAction === 'accept'
                                    }
                                >
                                    Approve
                                </CustomButton>
                            </div>
                            <CustomButton
                                onClick={() => setShouldAddReason(true)}
                                variant="outlineNoBorder"
                                className="w-full"
                            >
                                Request Revision
                            </CustomButton>
                        </>
                    )}
                </>
            )}
        </div>
    );
};

export default PostReview;
