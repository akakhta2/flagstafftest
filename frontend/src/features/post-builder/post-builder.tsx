import { useCallback, useEffect, useState } from 'react';

import { PostBuilderProps } from './post-builder.types';
import {
    CustomButton,
    LowCreditsWarningBanner,
    SplitLayoutPanel,
} from '../../ui';
import { useCreatePost } from './providers/post-builder-context';
import { PanelLeftSideContent, PanelRightSideContent } from './components';
import { LOW_CREDITS_THRESHOLD, useGetCreditsDetail } from '../../shared';
import toastHelper from '../../lib/tostify.helper';

import EyeIcon from '../../assets/images/svgs/eye-black.svg';
import CloseIcon from '../../assets/images/svgs/close-black.svg';

export const PostBuilder = ({
    initialPost,
    mode = 'create',
}: Readonly<PostBuilderProps>) => {
    const [isLowCreditsDismissed, setIsLowCreditsDismissed] = useState(false);

    const { data: creditsData, isError, error } = useGetCreditsDetail();

    const {
        showViewOnlyBanner,
        selectedResponse,
        setShowViewOnlyBanner,
        setShouldRestoreVersion,
        setMode,
    } = useCreatePost();

    const handleRestoreClick = useCallback(() => {
        setShowViewOnlyBanner(false);
        setShouldRestoreVersion(true);
        const timer = setTimeout(() => setShouldRestoreVersion(false), 2000);
        return () => clearTimeout(timer);
    }, [setShouldRestoreVersion, setShowViewOnlyBanner]);

    useEffect(() => {
        setMode(mode);
    }, [mode, setMode]);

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
            {showViewOnlyBanner && (
                <div className="flex items-center justify-between gap-2 pl-3 pr-6 py-2 rounded-xl bg-white mb-4">
                    <div>
                        <div className="flex gap-3 items-center">
                            <img src={EyeIcon} alt="eye icon" />
                            <h6 className="text-base text-[#4B5565] font-medium">
                                Currently you are in read only view to recover
                                version {selectedResponse?.version}. Click
                                Restore to continue.
                            </h6>
                        </div>
                    </div>
                    <div className="flex gap-4 items-center">
                        <CustomButton onClick={handleRestoreClick}>
                            Restore {selectedResponse?.version}
                        </CustomButton>
                        <button onClick={() => setShowViewOnlyBanner(false)}>
                            <img src={CloseIcon} alt="close icon" />
                        </button>
                    </div>
                </div>
            )}
            <SplitLayoutPanel
                leftSide={
                    <PanelLeftSideContent
                        mode={mode}
                        initialPost={initialPost}
                    />
                }
                rightSide={<PanelRightSideContent />}
            />
        </>
    );
};
