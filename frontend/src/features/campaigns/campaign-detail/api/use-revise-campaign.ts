import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../../shared';
import {
    ReviseCampaignPayload,
    RunCampaignResponse,
} from '../campaign-detail.types';

const reviseCampaign = async (
    id: number,
    payload: ReviseCampaignPayload
): Promise<RunCampaignResponse> => {
    const { data } = await baseAPIService.post<
        RunCampaignResponse,
        ReviseCampaignPayload
    >(`${ApiEndpoints.REVISE_CAMPAIGN}/${id}/`, payload);

    return data;
};

export const useReviseCampaign = (id: number) => {
    return useMutation<
        RunCampaignResponse,
        AxiosError<ErrorContract>,
        ReviseCampaignPayload
    >({
        mutationFn: (payload) => reviseCampaign(id, payload),
    });
};
