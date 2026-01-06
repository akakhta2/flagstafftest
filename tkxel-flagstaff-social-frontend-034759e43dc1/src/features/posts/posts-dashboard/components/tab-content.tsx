import { lazy, Suspense, useCallback, useEffect, useState } from 'react';

import { PostCard } from '.';
import { Post } from '../../posts.types';
import { useGetPosts } from '../api';
import toastHelper from '../../../../lib/tostify.helper';
import { Drawer, Loader, Modal } from '../../../../ui';
import { PostsGlobalFilter } from '../posts-dashboard.types';
import {
    ProfileRoleLabels,
    StorageKeys,
    useStorage,
    PostStatus,
} from '../../../../shared';

const PostReviewModalContent = lazy(() => import('./post-review'));
const RevisionRequestedDrawerContent = lazy(
    () => import('./revision-requested')
);

interface TabContentProps {
    postsFilter: PostsGlobalFilter;
    tabName: PostStatus;
    displayEmptyState?: (shouldShowEmptyState: boolean) => void;
    totalCount?: (value: number) => void;
    isLoadingData?: (loader: boolean) => void;
}

export const TabContent = ({
    postsFilter,
    tabName,
    displayEmptyState,
    totalCount,
    isLoadingData,
}: Readonly<TabContentProps>) => {
    const [showActionButton, setShowActionButton] = useState(false);
    const [canUpdatePostContent, setCanUpdatePostContent] = useState(false);
    const [showPostReviewModal, setShowPostReviewModal] = useState(false);
    const [showRevisionRequestDrawer, setShowRevisionRequestDrawer] =
        useState(false);
    const [record, setRecord] = useState<Post>(undefined);
    const { getItem } = useStorage();
    const loggedInUserRole = getItem(StorageKeys.USER_ROLE);

    const {
        data = [],
        isLoading,
        isError,
        error,
        isFetching,
    } = useGetPosts({
        status: tabName,
        selectedAccount: postsFilter.selectedAccount,
    });

    const handleClick = useCallback(
        (post: Post) => {
            setShowActionButton(
                loggedInUserRole !== ProfileRoleLabels.TEAM_MEMBER &&
                    loggedInUserRole !== ProfileRoleLabels.VIEW_ONLY &&
                    post.status === PostStatus.REVIEW
            );
            setCanUpdatePostContent(
                loggedInUserRole === ProfileRoleLabels.TEAM_MEMBER &&
                    post.status === PostStatus.REVISION
            );
            setRecord(post);
            if (post.status === PostStatus.REVISION) {
                setShowRevisionRequestDrawer(true);
            } else {
                setShowPostReviewModal(true);
            }
        },
        [loggedInUserRole]
    );

    useEffect(() => {
        if (totalCount && !(isLoading && isFetching)) {
            totalCount(
                data?.filter((post) => post.status === PostStatus.REVIEW)
                    .length ?? 0
            );
        }
    }, [data, isFetching, isLoading, totalCount]);

    useEffect(() => {
        if (isError && error) {
            const detail =
                error?.response?.data?.detail ?? 'Unable to get Posts';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    useEffect(() => {
        if (isLoadingData) {
            isLoadingData((isLoading || isFetching) ?? false);
        }
    }, [isLoading, isFetching, isLoadingData]);

    useEffect(() => {
        if (displayEmptyState) {
            displayEmptyState(
                !isLoading &&
                    !isFetching &&
                    data?.length === 0 &&
                    !isError &&
                    !error
            );
        }
    }, [isLoading, isFetching, data, displayEmptyState, isError, error]);

    const showLoader = isLoading || isFetching;
    const hasData =
        !showLoader && !isError && !error && data && data.length > 0;
    const showNoRecordFoundMessage =
        !showLoader && data.length === 0 && !displayEmptyState;

    return (
        <>
            {showLoader && (
                <div className="flex items-center justify-center min-h-[calc(100vh-258px)]">
                    <Loader message="Loading Posts" />
                </div>
            )}
            {hasData && (
                <div
                    className="
                        grid gap-4 
                        grid-cols-1 
                        sm:grid-cols-1 
                        md:grid-cols-2 
                        lg:grid-cols-3
                        xl:grid-cols-4
                        items-stretch"
                >
                    {Array.isArray(data) &&
                        data.length > 0 &&
                        data.map((post) => (
                            <PostCard
                                key={post.id}
                                post={post}
                                shouldDisplayStatus={tabName === PostStatus.ALL}
                                shouldDisplayAnalytics={
                                    tabName === PostStatus.POSTED
                                }
                                onCardClick={handleClick}
                            />
                        ))}
                </div>
            )}
            {showNoRecordFoundMessage && (
                <h2 className="text-center">No Record Found</h2>
            )}
            {showPostReviewModal && (
                <Modal
                    isOpen={showPostReviewModal}
                    onClose={() => setShowPostReviewModal(false)}
                    title={showActionButton ? 'Post Approval' : 'Post Detail'}
                    className="max-w-[469px]"
                    closeOnBackdropClick={false}
                >
                    <PostReviewModalContent
                        canPerformReview={showActionButton}
                        post={record}
                        onClose={() => setShowPostReviewModal(false)}
                    />
                </Modal>
            )}
            {showRevisionRequestDrawer && (
                <Drawer
                    isOpen={showRevisionRequestDrawer}
                    onClose={() => setShowRevisionRequestDrawer(false)}
                    title="Revision Requested"
                >
                    {showRevisionRequestDrawer && (
                        <Suspense
                            fallback={
                                <div className="p-10">
                                    <Loader message="Loading history" />
                                </div>
                            }
                        >
                            <RevisionRequestedDrawerContent
                                canDoRequestRevision={canUpdatePostContent}
                                post={record}
                            />
                        </Suspense>
                    )}
                </Drawer>
            )}
        </>
    );
};
