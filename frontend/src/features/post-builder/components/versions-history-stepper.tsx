import { useEffect, useMemo, useCallback } from 'react';

import { formatDistanceToNow } from 'date-fns';

import { ActionMenu, Loader, Step, Stepper } from '../../../ui';
import { useGetVersionHistory } from '../api';
import { Version } from '../post-builder.types';
import toastHelper from '../../../lib/tostify.helper';

import Avatar from '../../../assets/images/svgs/avatar.svg';
import SeparatorIcon from '../../../assets/images/svgs/separator.svg';
import RestoreIcon from '../../../assets/images/svgs/restore.svg';
import DislikeIcon from '../../../assets/images/svgs/dislike.svg';
import FeedbackIcon from '../../../assets/images/svgs/feedback.svg';
import LikeIcon from '../../../assets/images/svgs/like.svg';

interface VersionHistoryStepperProps {
    onRestore?: (version: Version) => void;
}

const VersionHistoryStepper = ({
    onRestore,
}: Readonly<VersionHistoryStepperProps>) => {
    const {
        data = [],
        isFetching,
        isLoading,
        isError,
        error,
    } = useGetVersionHistory();

    useEffect(() => {
        if (isError) {
            const detail =
                error?.response?.data?.detail ??
                'Unable to get version history';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    const handleRestore = useCallback(
        (entry: Version) => onRestore?.(entry),
        [onRestore]
    );

    const steps: Step[] = useMemo(() => {
        if (!data.length) return [];

        return data.map((entry): Step => {
            const { id, version_number, content, author, created_at, image } =
                entry;

            const actionItems = [
                {
                    label: 'Restore',
                    icon: RestoreIcon,
                    isAvailableAction: true,
                    onClick: () => handleRestore(entry),
                },
                {
                    label: 'Like',
                    icon: LikeIcon,
                    isAvailableAction: true,
                    onClick: () =>
                        console.log(`Liked version ${version_number}`),
                },
                {
                    label: 'Dislike',
                    icon: DislikeIcon,
                    isAvailableAction: true,
                    onClick: () =>
                        console.log(`Disliked version ${version_number}`),
                },
                {
                    label: 'Submit Feedback',
                    icon: FeedbackIcon,
                    isAvailableAction: true,
                    onClick: () =>
                        console.log(`Feedback for version ${version_number}`),
                },
            ];

            return {
                id,
                label: version_number,
                content: (
                    <div className="pl-6">
                        <div className="flex justify-between items-center gap-2">
                            <h3 className="text-lg font-medium text-[#263238]">
                                {entry?.title}
                            </h3>
                            <ActionMenu items={actionItems} className="w-44" />
                        </div>

                        <p className="text-base text-[#4B5565] mt-2">
                            {content}
                        </p>

                        <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                            <img
                                src={image || Avatar}
                                alt="avatar"
                                className="w-5 h-5 rounded-full"
                            />
                            <span className="text-[#4B5565] text-[13px]">
                                {author}
                            </span>
                            <img
                                src={SeparatorIcon}
                                alt="separator"
                                className="w-[2px] h-[2px]"
                            />
                            {created_at && (
                                <span className="text-[#4B5565] text-[13px]">
                                    {formatDistanceToNow(new Date(created_at), {
                                        addSuffix: true,
                                    })}
                                </span>
                            )}
                        </div>
                    </div>
                ),
            };
        });
    }, [data, handleRestore]);

    const isLoadingState = isFetching || isLoading;
    const shouldShowEmptyMessage = !isLoadingState && data.length === 0;

    let content;
    if (isLoadingState) {
        content = (
            <div className="flex items-center justify-center py-6">
                <Loader message="Loading Version History..." />
            </div>
        );
    } else if (shouldShowEmptyMessage) {
        content = (
            <div className="flex items-center justify-center py-6">
                <p className="text-center text-[#263238] text-sm leading-[150%] tracking-[0.15px]">
                    No version history found
                </p>
            </div>
        );
    } else {
        content = <Stepper steps={steps} />;
    }

    return <div className="max-w-md mx-auto mb-5">{content}</div>;
};

export default VersionHistoryStepper;
