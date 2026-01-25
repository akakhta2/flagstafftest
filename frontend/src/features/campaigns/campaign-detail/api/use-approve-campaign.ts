import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../../shared';
import { RunCampaignResponse } from '../campaign-detail.types';

const approveCampaign = async (id: number): Promise<RunCampaignResponse> => {
    const { data } = await baseAPIService.post<RunCampaignResponse, {}>(
        `${ApiEndpoints.APPROVE_CAMPAIGN}/${id}/`,
        {}
    );

    return data;
};

export const useApproveCampaign = (id: number) => {
    return useMutation<RunCampaignResponse, AxiosError<ErrorContract>, {}>({
        mutationFn: () => approveCampaign(id),
    });
};
