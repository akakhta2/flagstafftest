import { useEffect, useState } from 'react';

import { LowCreditsWarningBanner, SplitLayoutPanel } from '../../../ui';
import { CampaignBuilderLeft, CampaignBuilderRight } from './components';
import { LOW_CREDITS_THRESHOLD, useGetCreditsDetail } from '../../../shared';
import toastHelper from '../../../lib/tostify.helper';

export const CampaignBuilder = () => {
    const [isLowCreditsDismissed, setIsLowCreditsDismissed] = useState(false);

    const { data: creditsData, isError, error } = useGetCreditsDetail();

    useEffect(() => {
        if (isError && error) {
            const detail =
                error?.response?.data?.detail ?? 'Unable to get credits detail';
            toastHelper.error(detail);
        }
    }, [error, isError]);

    const shouldShowLowCreditsWarning =
        !isLowCreditsDismissed &&
        creditsData?.remaining !== undefined &&
        creditsData.remaining <= LOW_CREDITS_THRESHOLD;
    return (
        <>
            {shouldShowLowCreditsWarning && (
                <LowCreditsWarningBanner
                    availableCredits={creditsData?.remaining}
                    onClose={() => setIsLowCreditsDismissed(true)}
                />
            )}
            <SplitLayoutPanel
                leftSide={<CampaignBuilderLeft />}
                rightSide={<CampaignBuilderRight />}
            />
        </>
    );
};
