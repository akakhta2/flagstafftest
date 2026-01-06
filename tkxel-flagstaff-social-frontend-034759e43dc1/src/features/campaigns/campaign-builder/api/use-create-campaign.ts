import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../../shared';
import {
    CreateCampaignPayload,
    CreateCampaignResponse,
} from '../campaign-builder.types';

const createCampaign = async (
    payload: CreateCampaignPayload
): Promise<CreateCampaignResponse> => {
    const { data } = await baseAPIService.post<
        CreateCampaignResponse,
        CreateCampaignPayload
    >(`${ApiEndpoints.CREATE_CAMPAIGN}/`, payload);

    return data;
};

export const useCreateCampaign = () => {
    return useMutation<
        CreateCampaignResponse,
        AxiosError<ErrorContract>,
        CreateCampaignPayload
    >({
        mutationFn: (payload) => createCampaign(payload),
    });
};
