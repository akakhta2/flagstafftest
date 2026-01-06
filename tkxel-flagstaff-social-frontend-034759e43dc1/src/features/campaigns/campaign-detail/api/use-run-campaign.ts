import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../../shared';
import { RunCampaignResponse } from '../campaign-detail.types';

const runCampaign = async (id: number): Promise<RunCampaignResponse> => {
    const { data } = await baseAPIService.post<RunCampaignResponse, {}>(
        `${ApiEndpoints.RUN_CAMPAIGN}/${id}/`,
        {}
    );

    return data;
};

export const useRunCampaign = (id: number) => {
    return useMutation<RunCampaignResponse, AxiosError<ErrorContract>, {}>({
        mutationFn: () => runCampaign(id),
    });
};
