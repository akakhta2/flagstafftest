import { lazy, memo, Suspense, useCallback, useMemo, useState } from 'react';

import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import {
    getPlatformIcon,
    ProfileRoleLabels,
    QueryKeys,
    StorageKeys,
    useStorage,
} from '../../../../shared';
import { ActionMenu, Chips, CustomButton, Loader, Modal } from '../../../../ui';
import { CampaignDetailResponse } from '../campaign-detail.types';
import { useApproveCampaign, usePauseCampaign, useSaveAsDraft } from '../api';
import {
    getStatusChipsLabel,
    getStatusChipsVarient,
} from '../../campaigns.constants';
import toastHelper from '../../../../lib/tostify.helper';
import { formatUTCDateInDDMMMYYYY } from '../../../../lib';
import { PagesRoutes } from '../../../../routes';
import { CampaignsStatus } from '../../campaigns.types';

import UsersIcon from '../../../../assets/images/svgs/users.svg';
import HeartIcon from '../../../../assets/images/svgs/heart-inside-box.svg';
import ChatIcon from '../../../../assets/images/svgs/chat.svg';
import UserIcon from '../../../../assets/images/svgs/user.svg?react';
import CalenderIcon from '../../../../assets/images/svgs/calender.svg?react';
import RestoreIcon from '../../../../assets/images/svgs/restore.svg';
import ApproveIcon from '../../../../assets/images/svgs/approve.svg';
import RejectIcon from '../../../../assets/images/svgs/reject.svg';

const RejectCampaignModalContent = lazy(() => import('./reject-campaign'));
const ReviseCampaignModalContent = lazy(() => import('./revise-campaign'));
const RunCampaignConfirmation = lazy(
    () => import('./run-campaign-confirmation')
);

const Sidebar = ({ data }: Readonly<{ data: CampaignDetailResponse }>) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { getItem } = useStorage();

    const [showRejectModal, setShowRejectModal] = useState(false);
    const [showRevisionModal, setShowRevisionModal] = useState(false);
    const [runCampaignConfirmationModal, setRunCampaignConfirmationModal] =
        useState(false);

    const { mutate: approveCampaign, isPending } = useApproveCampaign(
        data.campaign_id
    );
    const { mutate: pauseCampaign, isPending: isPendingPauseCampaign } =
        usePauseCampaign(data.campaign_id);
    const { mutate: saveAsDraftCampaign, isPending: isPendingSaveAsDraft } =
        useSaveAsDraft(data.campaign_id);

    const startDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(data.start_date),
        [data]
    );
    const endDate = useMemo(
        () => formatUTCDateInDDMMMYYYY(data.end_date),
        [data]
    );

    const showError = useCallback((err: any, fallback: string) => {
        const msg = err?.response?.data?.detail ?? fallback;
        toastHelper.error(msg);
    }, []);

    const showSuccess = useCallback((msg?: string, fallback?: string) => {
        toastHelper.success(msg ?? fallback);
    }, []);

    const invalidateQueries = useCallback(() => {
        queryClient.invalidateQueries({
            queryKey: [QueryKeys.GET_CAMPAIGNS],
        });
        queryClient.invalidateQueries({
            queryKey: [QueryKeys.GET_CAMPAIGN_DETAIL],
        });
    }, [queryClient]);

    const handleApproveCampaign = useCallback(() => {
        approveCampaign(
            {},
            {
                onSuccess: (response) => {
                    invalidateQueries();
                    showSuccess(
                        response?.detail,
                        'Campaign Approved successfully'
                    );
                    navigate(PagesRoutes.CAMPAIGNS);
                },
                onError: (err) => {
                    const detail = err?.response?.data?.detail;
                    showError(detail, 'Unable to approve campaign');
                },
            }
        );
    }, [approveCampaign, invalidateQueries, navigate, showError, showSuccess]);

    const handlePauseCampaign = useCallback(() => {
        pauseCampaign(
            {},
            {
                onSuccess: (response) => {
                    invalidateQueries();
                    showSuccess(
                        response?.detail,
                        'Campaign Paused successfully'
                    );
                    navigate(PagesRoutes.CAMPAIGNS);
                },
                onError: (err) => {
                    const detail = err?.response?.data?.detail;
                    showError(detail, 'Unable to pause campaign');
                },
            }
        );
    }, [invalidateQueries, navigate, pauseCampaign, showError, showSuccess]);

    const handleSaveAsDraft = useCallback(() => {
        saveAsDraftCampaign(
            {},
            {
                onSuccess: (response) => {
                    invalidateQueries();
                    showSuccess(
                        response?.detail,
                        'Campaign Saved as Draft successfully'
                    );
                    navigate(PagesRoutes.CAMPAIGNS);
                },
                onError: (err) => {
                    const detail = err?.response?.data?.detail;
                    showError(detail, 'Unable to save campaign as draft');
                },
            }
        );
    }, [
        invalidateQueries,
        navigate,
        saveAsDraftCampaign,
        showError,
        showSuccess,
    ]);

    const role = getItem(StorageKeys.USER_ROLE);

    return (
        <>
            <div className="grow w-full lg:w-4/12 bg-white rounded-xl p-4 z-10 relative h-auto overflow-auto flex flex-col">
                <div className="flex gap-2 justify-between items-center mb-[18px]">
                    <h1 className="font-medium text-[28px] text-[#263238]">
                        {data.campaign_name}
                    </h1>
                    <div className="flex-shrink-0 flex gap-2">
                        <div>
                            <Chips
                                value={
                                    getStatusChipsLabel(
                                        data?.campaign_status
                                    ) ?? 'N/A'
                                }
                                variant={getStatusChipsVarient(
                                    data?.campaign_status
                                )}
                            />
                        </div>
                        {role !== ProfileRoleLabels.VIEW_ONLY &&
                            role !== ProfileRoleLabels.TEAM_MEMBER &&
                            data.campaign_status === CampaignsStatus.REVIEW && (
                                <div>
                                    <ActionMenu
                                        buttonStyle="px-1 py-1"
                                        className="w-80 -left-80"
                                        items={[
                                            {
                                                label: 'Approve Campaign',
                                                onClick: handleApproveCampaign,
                                                isAvailableAction: true,
                                                icon: ApproveIcon,
                                            },
                                            {
                                                label: 'Revision Request',
                                                onClick: () =>
                                                    setShowRevisionModal(true),
                                                isAvailableAction: true,
                                                icon: RestoreIcon,
                                            },
                                            {
                                                label: 'Reject Campaign',
                                                onClick: () =>
                                                    setShowRejectModal(true),
                                                isAvailableAction: true,
                                                icon: RejectIcon,
                                            },
                                        ]}
                                    />
                                </div>
                            )}
                    </div>
                </div>
                <div className="space-y-3 flex-grow">
                    <div className="bg-[#F8FAFC] p-3 rounded-xl">
                        <div className="flex items-start gap-2">
                            <UserIcon className="text-[#4B5565]" />
                            <div className="space-y-1">
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Campaign goals
                                </h6>
                                <p className="text-sm leading-5 text-[#697586]">
                                    {data.campaign_goal}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-[#F8FAFC] p-3 rounded-xl">
                        <div className="flex items-start gap-2">
                            <img
                                src={UsersIcon}
                                alt="users"
                                className="mt-[2px]"
                            />
                            <div className="space-y-2">
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Targeted Audience
                                </h6>
                                {data?.target_audience?.age?.length > 0 &&
                                    data?.target_audience?.age.map((a) =>
                                        a === 'all' ? (
                                            <Chips
                                                key={a}
                                                variant="default"
                                                value="All Years"
                                                className="mr-1"
                                            />
                                        ) : (
                                            <Chips
                                                key={a}
                                                variant="default"
                                                value={`${a}Y`}
                                                className="mr-1"
                                            />
                                        )
                                    )}
                                {data?.target_audience?.gender?.length > 0 &&
                                    data?.target_audience?.gender.map((g) =>
                                        g === 'all' ? (
                                            <Chips
                                                key={g}
                                                variant="default"
                                                value="All Genders"
                                                className="mr-1"
                                            />
                                        ) : (
                                            <Chips
                                                key={g}
                                                variant="default"
                                                value={g}
                                                className="mr-1"
                                            />
                                        )
                                    )}
                            </div>
                        </div>
                    </div>
                    <div className="bg-[#F8FAFC] p-3 rounded-xl grow">
                        <div className="flex items-start gap-2">
                            <img src={HeartIcon} alt="heart" className="mt-1" />
                            <div className="space-y-1">
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Platform
                                </h6>
                                <p className="text-sm leading-5 text-[#697586] align-middle">
                                    <img
                                        src={getPlatformIcon(
                                            data.posts?.[0]?.platform ||
                                                'twitter'
                                        )}
                                        alt="platform"
                                        className="w-4 h-4 inline-block mb-1 mr-1"
                                    />
                                    X formally twitter
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-[#F8FAFC] p-3 rounded-xl grow">
                        <div className="flex items-start gap-2">
                            <CalenderIcon className="text-[#4B5565] mt-[2px]" />
                            <div className="space-y-1">
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Duration
                                </h6>
                                <p className="text-sm leading-5 text-[#697586]">
                                    {startDate} - {endDate}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-[#F8FAFC] p-3 rounded-xl grow max-w-[216px]">
                        <div className="flex items-start gap-2">
                            <img
                                src={ChatIcon}
                                alt="chat"
                                className="mt-[2px]"
                            />
                            <div className="space-y-1">
                                <h6 className="text-[#4B5565] font-medium text-sm">
                                    Post Count
                                </h6>
                                <p className="text-sm leading-5 text-[#697586]">
                                    {data.total_posts}
                                </p>
                            </div>
                        </div>
                    </div>
                    {data?.campaign_comment && (
                        <div className="bg-[#F8FAFC] p-3 rounded-xl grow">
                            <div className="flex items-start gap-2">
                                <CalenderIcon className="text-[#4B5565] mt-[2px]" />
                                <div className="space-y-1">
                                    <h6 className="text-[#4B5565] font-medium text-sm">
                                        Feedback
                                    </h6>
                                    <p className="text-sm leading-5 text-[#697586]">
                                        {data?.campaign_comment}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="mt-4 flex gap-3 justify-end lg:mt-auto">
                    {role !== ProfileRoleLabels.VIEW_ONLY && (
                        <>
                            {data?.campaign_status !==
                                CampaignsStatus.PUBLISHED && (
                                <CustomButton
                                    disabled={
                                        isPending || isPendingPauseCampaign
                                    }
                                    isSubmitting={isPendingSaveAsDraft}
                                    onClick={handleSaveAsDraft}
                                    variant="outlineNoBorder"
                                    className="font-normal"
                                >
                                    Save as Draft
                                </CustomButton>
                            )}
                            {(data?.campaign_status === CampaignsStatus.DRAFT ||
                                data?.campaign_status ===
                                    CampaignsStatus.PAUSED) && (
                                <CustomButton
                                    onClick={() =>
                                        setRunCampaignConfirmationModal(true)
                                    }
                                    isSubmitting={isPending}
                                    disabled={isPendingSaveAsDraft}
                                >
                                    Run Campaign
                                </CustomButton>
                            )}
                            {(data?.campaign_status ===
                                CampaignsStatus.PROGRESS ||
                                data?.campaign_status ===
                                    CampaignsStatus.SCHEDULED) && (
                                <CustomButton
                                    onClick={handlePauseCampaign}
                                    isSubmitting={isPendingPauseCampaign}
                                    disabled={isPendingSaveAsDraft}
                                >
                                    Pause Campaign
                                </CustomButton>
                            )}
                        </>
                    )}
                </div>
            </div>
            {showRejectModal && data && (
                <Modal
                    isOpen={showRejectModal}
                    onClose={() => setShowRejectModal(false)}
                    title="Campaign Rejection"
                    className="max-w-[469px]"
                    closeOnBackdropClick={false}
                >
                    <Suspense
                        fallback={<Loader message="Loading Reject Modal" />}
                    >
                        <RejectCampaignModalContent
                            data={data}
                            onClose={() => setShowRejectModal(false)}
                        />
                    </Suspense>
                </Modal>
            )}

            {showRevisionModal && data && (
                <Modal
                    isOpen={showRevisionModal}
                    onClose={() => setShowRevisionModal(false)}
                    title="Revision Request"
                    className="max-w-[469px]"
                    closeOnBackdropClick={false}
                >
                    <Suspense
                        fallback={
                            <Loader message="Loading Revise Request Modal" />
                        }
                    >
                        <ReviseCampaignModalContent
                            data={data}
                            onClose={() => setShowRevisionModal(false)}
                        />
                    </Suspense>
                </Modal>
            )}

            {runCampaignConfirmationModal && (
                <RunCampaignConfirmation
                    data={data}
                    onClose={() => setRunCampaignConfirmationModal(false)}
                />
            )}
        </>
    );
};

export const MemoSidebar = memo(Sidebar);
