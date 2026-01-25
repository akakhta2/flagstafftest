import { useCallback, useEffect, useMemo, useState } from 'react';

import { useNavigate } from 'react-router-dom';

import {
    CustomButton,
    EmptyState,
    Loader,
    Tabs,
    SelectOption,
    SelectSocialAccount,
    ConnectSocialAccountsModal,
} from '../../../ui';
import { TabContent } from './components';
import { PagesRoutes } from '../../../routes';
import {
    getPlatformIcon,
    PostStatus,
    ProfileRoleLabels,
    StorageKeys,
    useGetConnectedSocialAccounts,
    useStorage,
} from '../../../shared';
import toastHelper from '../../../lib/tostify.helper';
import { TabsLabelMap } from './posts-dashboard.constants';
import { PostsGlobalFilter, PostsTabItem } from './posts-dashboard.types';
import { SocialAccountService } from '../../../services';

import StarsIcon from '../../../assets/images/svgs/stars.svg';
import EmptyStateIcon from '../../../assets/images/svgs/posts-empty-state.svg';

const DEFAULT_ACTIVE_TAB = PostStatus.ALL;

const PostsDashboard = () => {
    const navigate = useNavigate();
    const { getItem } = useStorage();

    const role = getItem(StorageKeys.USER_ROLE);

    const {
        data = [],
        isLoading,
        error,
        isError,
        isFetching,
    } = useGetConnectedSocialAccounts();

    const [totalCountInReviewState, setTotalCountInReviewState] =
        useState<number>(undefined);
    const [isLoadingPosts, setIsLoadingPosts] = useState(false);
    const [filters, setFilters] = useState<PostsGlobalFilter>({
        selectedAccount: SocialAccountService.getSelectedAccount()?.id ?? null,
    });
    const [shouldShowEmptyState, setShouldShowEmptyState] =
        useState<boolean>(false);
    const [connectedAccounts, setConnectedAccounts] = useState<SelectOption[]>(
        []
    );

    const handleAccountChange = useCallback(
        (value: number) => {
            const selectedAccount = data.find(
                (account) => account.id === value
            );
            if (!selectedAccount) return;
            SocialAccountService.setSelectedAccount(selectedAccount);
            setFilters((prev) => ({ ...prev, selectedAccount: value }));
        },
        [data]
    );

    const tabs: PostsTabItem[] = useMemo(
        () => [
            {
                label: TabsLabelMap[PostStatus.ALL],
                value: PostStatus.ALL,
                content: (
                    <TabContent
                        tabName={PostStatus.ALL}
                        postsFilter={filters}
                        displayEmptyState={setShouldShowEmptyState}
                        totalCount={setTotalCountInReviewState}
                        isLoadingData={setIsLoadingPosts}
                    />
                ),
            },
            {
                label: TabsLabelMap[PostStatus.REVIEW],
                value: PostStatus.REVIEW,
                content: (
                    <TabContent
                        tabName={PostStatus.REVIEW}
                        postsFilter={filters}
                        totalCount={setTotalCountInReviewState}
                        isLoadingData={setIsLoadingPosts}
                    />
                ),
                count: totalCountInReviewState,
            },
            {
                label: TabsLabelMap[PostStatus.DRAFT as string],
                value: PostStatus.DRAFT,
                content: (
                    <TabContent
                        tabName={PostStatus.DRAFT}
                        postsFilter={filters}
                    />
                ),
            },
            {
                label: TabsLabelMap[PostStatus.POSTED],
                value: PostStatus.POSTED,
                content: (
                    <TabContent
                        tabName={PostStatus.POSTED}
                        postsFilter={filters}
                    />
                ),
            },
            {
                label: TabsLabelMap[PostStatus.SCHEDULED],
                value: PostStatus.SCHEDULED,
                content: (
                    <TabContent
                        tabName={PostStatus.SCHEDULED}
                        postsFilter={filters}
                    />
                ),
            },
            {
                label: TabsLabelMap[PostStatus.REVISION],
                value: PostStatus.REVISION,
                content: (
                    <TabContent
                        tabName={PostStatus.REVISION}
                        postsFilter={filters}
                    />
                ),
            },
            {
                label: TabsLabelMap[PostStatus.REJECTED],
                value: PostStatus.REJECTED,
                content: (
                    <TabContent
                        tabName={PostStatus.REJECTED}
                        postsFilter={filters}
                    />
                ),
            },
        ],
        [filters, totalCountInReviewState]
    );

    useEffect(() => {
        if (isError && error) {
            const detail =
                error?.response?.data?.detail ??
                'Unable to get Connected Social Accounts';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    useEffect(() => {
        if (
            !isLoading &&
            !isFetching &&
            Array.isArray(data) &&
            data.length > 0
        ) {
            const connected: SelectOption[] = [];
            for (const account of data) {
                connected.push({
                    label: account.account_holder_name,
                    value: account.id,
                    imageUrl: getPlatformIcon(account.social_platform),
                    imageAlt: account.social_platform,
                    socialAccountUserName: account.social_username,
                });
            }
            setConnectedAccounts(connected);
            const connectedAccount = SocialAccountService.getSelectedAccount();
            setFilters((prev) => ({
                ...prev,
                selectedAccount: connectedAccount?.id ?? data[0].id,
            }));
            if (!connectedAccount) {
                SocialAccountService.setSelectedAccount(data[0]);
            }
        }
    }, [data, isLoading, isFetching]);

    useEffect(() => {
        setShouldShowEmptyState(false);
    }, [filters.selectedAccount]);

    if (isLoading || isFetching) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader />
            </div>
        );
    }

    if (Array.isArray(data) && data.length === 0) {
        return <ConnectSocialAccountsModal />;
    }

    return (
        <div className="bg-[#FFFFFF66] rounded-2xl p-6 min-h-[calc(100vh-90px)] mb-6 pb-20 relative z-10 overflow-auto">
            <div className="flex items-center justify-between gap-5 flex-wrap">
                <div>
                    <h1 className="text-[22px] font-medium text-[#000000DE] leading-[124%] tracking-[0.25px]">
                        Your Post Dashboard
                    </h1>
                    <p className="text-base font-medium text-[#4B5565] leading-[150%] tracking-[0.15px]">
                        Manage all your posts, whether scheduled, live, or still
                        in draft from one place.
                    </p>
                </div>
                <div className="flex gap-3 flex-col sm:flex-row w-full sm:w-auto">
                    <SelectSocialAccount
                        options={connectedAccounts}
                        value={filters.selectedAccount}
                        onChange={(value) =>
                            handleAccountChange(value as number)
                        }
                        placeholder="Choose an account"
                        className="min-w-56 flex-1"
                    />
                    {!shouldShowEmptyState && (
                        <CustomButton
                            disabled={
                                !filters.selectedAccount ||
                                role === ProfileRoleLabels.VIEW_ONLY
                            }
                            prefixIcon={
                                <img
                                    src={StarsIcon}
                                    alt="Stars Icon"
                                    className="w-4 h-4"
                                />
                            }
                            onClick={() => navigate(PagesRoutes.CREATE_POST)}
                            className="text-sm tracking-[0.46px] w-full h-auto md:h-12 flex-1"
                        >
                            Create Post
                        </CustomButton>
                    )}
                </div>
            </div>

            {shouldShowEmptyState ? (
                <div className="mt-5">
                    <EmptyState
                        title="Let’s Get Started"
                        description="Start creating your first post with AI and build your content library."
                        buttonText="Create Post"
                        icon={EmptyStateIcon}
                        onButtonClick={() => navigate(PagesRoutes.CREATE_POST)}
                        linesColor="dfdede"
                        shouldShowButton={role !== ProfileRoleLabels.VIEW_ONLY}
                        buttonPrefix={
                            <img
                                src={StarsIcon}
                                alt="Stars Icon"
                                className="w-4 h-4"
                            />
                        }
                    />
                </div>
            ) : (
                filters.selectedAccount && (
                    <Tabs
                        showCount={!isLoadingPosts}
                        tabs={tabs}
                        defaultActive={DEFAULT_ACTIVE_TAB}
                        className="flex-shrink-0 min-w-fit mt-4"
                    />
                )
            )}
        </div>
    );
};

export default PostsDashboard;
