import { useCallback, useEffect } from 'react';

import { useNavigate } from 'react-router-dom';

import { CampaignCard } from '.';
import { useGetCampaigns } from '../api';
import toastHelper from '../../../../lib/tostify.helper';
import { Loader } from '../../../../ui';
import { Campaign, PostsGlobalFilter } from '../campaigns-dashboard.types';
import { CampaignsStatus } from '../../campaigns.types';
import { PagesRoutes } from '../../../../routes';

interface TabContentProps {
    postsFilter: PostsGlobalFilter;
    tabName: CampaignsStatus;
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
    const navigate = useNavigate();

    const {
        data = [],
        isLoading,
        isError,
        error,
        isFetching,
    } = useGetCampaigns({
        status:
            tabName === CampaignsStatus.ALL
                ? ('' as unknown as CampaignsStatus)
                : tabName,
        account_id: postsFilter.account_id,
    });

    const handleClick = useCallback(
        (post: Campaign) => {
            navigate(
                `${PagesRoutes.CAMPAIGN_DETAIL}/${post.id}?name=${post.name}`
            );
        },
        [navigate]
    );

    useEffect(() => {
        if (isLoadingData) {
            isLoadingData((isLoading || isFetching) ?? false);
        }
    }, [isLoading, isFetching, isLoadingData]);

    useEffect(() => {
        if (totalCount && !(isLoading && isFetching)) {
            totalCount(
                data?.filter((post) => post.status === CampaignsStatus.REVIEW)
                    .length ?? 0
            );
        }
    }, [data, isFetching, isLoading, totalCount]);

    useEffect(() => {
        if (isError && error) {
            const detail =
                error?.response?.data?.detail ?? 'Unable to get Campaigns';
            toastHelper.error(detail);
        }
    }, [isError, error]);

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
                    <Loader message="Loading Campaigns" />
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
                        data.map((item) => (
                            <CampaignCard
                                key={item.id}
                                campaign={item}
                                onCardClick={handleClick}
                            />
                        ))}
                </div>
            )}
            {showNoRecordFoundMessage && (
                <h2 className="text-center">No Record Found</h2>
            )}
        </>
    );
};
