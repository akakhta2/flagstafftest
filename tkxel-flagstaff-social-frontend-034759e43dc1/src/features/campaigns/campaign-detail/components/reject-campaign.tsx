import { useCallback, useState } from 'react';

import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import { CustomButton } from '../../../../ui';
import { QueryKeys } from '../../../../shared';
import { CampaignDetailResponse } from '../campaign-detail.types';
import { useRejectCampaign } from '../api';
import { PagesRoutes } from '../../../../routes';
import toastHelper from '../../../../lib/tostify.helper';

interface RejectCampaignProps {
    data: CampaignDetailResponse;
    onClose?: () => void;
}

const RejectCampaign = ({ data, onClose }: Readonly<RejectCampaignProps>) => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const [reason, setReason] = useState('');

    const { mutate: rejectCampaign, isPending } = useRejectCampaign(
        data.campaign_id
    );

    const handleRejectCampaign = useCallback(() => {
        rejectCampaign(
            {
                reason,
            },
            {
                onSuccess: (response) => {
                    toastHelper.success(
                        response?.detail ?? 'Campaign Rejected'
                    );
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_CAMPAIGNS],
                    });
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_CAMPAIGN_DETAIL],
                    });
                    navigate(PagesRoutes.CAMPAIGNS);

                    onClose?.();
                },
                onError: (err) => {
                    const detail =
                        err?.response?.data?.detail ??
                        'Unable to Reject Campaign';
                    toastHelper.error(detail);
                },
            }
        );
    }, [navigate, onClose, queryClient, reason, rejectCampaign]);

    return (
        <div>
            <p className="text-sm text-[#4B5565] leading-7 tracking-[0.1px] mb-2">
                Do you really want to reject the campaign?
            </p>
            <hr className="-mx-6 mb-2"></hr>
            <div className="space-y-1">
                <label
                    htmlFor="reason"
                    className="text-[#263238] font-medium text-sm"
                >
                    Add Reason:
                </label>
                <input
                    className="w-full border rounded-lg p-3 bg-white border-[#D0D5DD] hover:border-[#3C4194] focus:border-[#3C4194] focus-visible:outline-none pr-10"
                    placeholder="Enter Reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                />
            </div>

            <div className="flex gap-4 justify-end items-center mt-6">
                <CustomButton
                    variant="outline"
                    onClick={() => onClose?.()}
                    disabled={isPending}
                >
                    Cancel
                </CustomButton>

                <CustomButton
                    onClick={handleRejectCampaign}
                    disabled={isPending}
                    isSubmitting={isPending}
                >
                    Submit
                </CustomButton>
            </div>
        </div>
    );
};

export default RejectCampaign;
