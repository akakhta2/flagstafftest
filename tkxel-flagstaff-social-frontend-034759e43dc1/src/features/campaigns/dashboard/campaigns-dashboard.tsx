import { useCallback, useEffect, useMemo, useState } from 'react';

import { useNavigate } from 'react-router-dom';

import {
    ConnectSocialAccountsModal,
    CustomButton,
    EmptyState,
    Loader,
    SelectOption,
    SelectSocialAccount,
    Tabs,
} from '../../../ui';
import { TabContent } from './components';
import { PagesRoutes } from '../../../routes';
import { CampaignsStatus } from '../campaigns.types';
import {
    getPlatformIcon,
    ProfileRoleLabels,
    StorageKeys,
    useGetConnectedSocialAccounts,
    useStorage,
} from '../../../shared';
import { TabsLabelMap } from './campaigns-dashboard.constants';
import { PostsGlobalFilter, PostsTabItem } from './campaigns-dashboard.types';
import { SocialAccountService } from '../../../services';
import toastHelper from '../../../lib/tostify.helper';

import StarsIcon from '../../../assets/images/svgs/stars.svg';
import EmptyStateIcon from '../../../assets/images/svgs/posts-empty-state.svg';

const DEFAULT_ACTIVE_TAB = CampaignsStatus.ALL;

const CampaignsDashboard = () => {
    const navigate = useNavigate();
    const { getItem } = useStorage();
    const [isLoadingPosts, setIsLoadingPosts] = useState(false);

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
    const [filters, setFilters] = useState<PostsGlobalFilter>({
        account_id: null,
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
            setFilters((prev) => ({ ...prev, account_id: value }));
        },
        [data]
    );

    const tabs: PostsTabItem[] = useMemo(
        () => [
            {
                label: TabsLabelMap[CampaignsStatus.ALL],
                value: CampaignsStatus.ALL,
                content: (
                    <TabContent
                        tabName={CampaignsStatus.ALL}
                        postsFilter={filters}
                        displayEmptyState={setShouldShowEmptyState}
                        totalCount={setTotalCountInReviewState}
                        isLoadingData={setIsLoadingPosts}
                    />
                ),
            },
            {
                label: TabsLabelMap[CampaignsStatus.REVIEW],
                value: CampaignsStatus.REVIEW,
                content: (
                    <TabContent
                        tabName={CampaignsStatus.REVIEW}
                        postsFilter={filters}
                        totalCount={setTotalCountInReviewState}
                        isLoadingData={setIsLoadingPosts}
                    />
                ),
                count: totalCountInReviewState,
            },
            {
                label: TabsLabelMap[CampaignsStatus.DRAFT as string],
                value: CampaignsStatus.DRAFT,
                content: (
                    <TabContent
                        tabName={CampaignsStatus.DRAFT}
                        postsFilter={filters}
                    />
                ),
            },
            {
                label: TabsLabelMap[CampaignsStatus.PUBLISHED],
                value: CampaignsStatus.PUBLISHED,
                content: (
                    <TabContent
                        tabName={CampaignsStatus.PUBLISHED}
                        postsFilter={filters}
                    />
                ),
            },
            {
                label: TabsLabelMap[CampaignsStatus.PROGRESS],
                value: CampaignsStatus.PROGRESS,
                content: (
                    <TabContent
                        tabName={CampaignsStatus.PROGRESS}
                        postsFilter={filters}
                    />
                ),
            },
            {
                label: TabsLabelMap[CampaignsStatus.REVISION],
                value: CampaignsStatus.REVISION,
                content: (
                    <TabContent
                        tabName={CampaignsStatus.REVISION}
                        postsFilter={filters}
                    />
                ),
            },
            {
                label: TabsLabelMap[CampaignsStatus.REJECTED],
                value: CampaignsStatus.REJECTED,
                content: (
                    <TabContent
                        tabName={CampaignsStatus.REJECTED}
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
                account_id: connectedAccount?.id ?? data[0]?.id,
            }));
            if (!connectedAccount) {
                SocialAccountService.setSelectedAccount(data[0]);
            }
        }
    }, [data, isLoading, isFetching]);

    useEffect(() => {
        setShouldShowEmptyState(false);
    }, [filters.account_id]);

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
                        {shouldShowEmptyState ? 'Setup Campaigns' : 'Campaigns'}
                    </h1>
                    <p className="text-base font-medium text-[#4B5565] leading-[150%] tracking-[0.15px]">
                        {shouldShowEmptyState
                            ? 'Generate tailored campaigns that speak to your audience'
                            : `Manage all your campaigns, whether scheduled, live, or
                        still in draft from one place.`}
                    </p>
                </div>
                <div className="flex gap-3 flex-col sm:flex-row w-full sm:w-auto">
                    <SelectSocialAccount
                        options={connectedAccounts}
                        value={filters?.account_id}
                        onChange={(value) =>
                            handleAccountChange(value as number)
                        }
                        placeholder="Choose an account"
                        className="min-w-56 flex-1"
                    />
                    {!shouldShowEmptyState && (
                        <CustomButton
                            disabled={
                                !filters.account_id ||
                                role === ProfileRoleLabels.VIEW_ONLY
                            }
                            prefixIcon={
                                <img
                                    src={StarsIcon}
                                    alt="Stars Icon"
                                    className="w-4 h-4"
                                />
                            }
                            onClick={() =>
                                navigate(PagesRoutes.CREATE_CAMPAIGN)
                            }
                            className="text-sm tracking-[0.46px] w-full h-auto md:h-12 flex-1"
                        >
                            Create Campaigns
                        </CustomButton>
                    )}
                </div>
            </div>

            {shouldShowEmptyState ? (
                <div className="mt-5">
                    <EmptyState
                        title="Create Campaign"
                        description="Create campaigns that drive results for your brand."
                        buttonText="Create Campaign"
                        icon={EmptyStateIcon}
                        onButtonClick={() =>
                            navigate(PagesRoutes.CREATE_CAMPAIGN)
                        }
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
                filters.account_id && (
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

export default CampaignsDashboard;
