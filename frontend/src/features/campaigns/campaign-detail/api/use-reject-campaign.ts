import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../../shared';
import {
    RejectCampaignPayload,
    RunCampaignResponse,
} from '../campaign-detail.types';

const rejectCampaign = async (
    id: number,
    payload: RejectCampaignPayload
): Promise<RunCampaignResponse> => {
    const { data } = await baseAPIService.post<
        RunCampaignResponse,
        RejectCampaignPayload
    >(`${ApiEndpoints.REJECT_CAMPAIGN}/${id}/`, payload);

    return data;
};

export const useRejectCampaign = (id: number) => {
    return useMutation<
        RunCampaignResponse,
        AxiosError<ErrorContract>,
        RejectCampaignPayload
    >({
        mutationFn: (payload) => rejectCampaign(id, payload),
    });
};
