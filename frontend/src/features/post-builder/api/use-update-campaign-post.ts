import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import {
    RevisePostResponse,
    UpdateCampaignPostPayload,
} from '../post-builder.types';

const updateCampaignPost = async (
    id: number,
    payload: UpdateCampaignPostPayload
): Promise<RevisePostResponse> => {
    const { data } = await baseAPIService.put<
        RevisePostResponse,
        UpdateCampaignPostPayload
    >(`${ApiEndpoints.UPDATE_CAMPAIGN_POST}/${id}/`, payload);

    return data;
};

export const useUpdateCampaignPost = (id: number) => {
    return useMutation<
        RevisePostResponse,
        AxiosError<ErrorContract>,
        UpdateCampaignPostPayload
    >({
        mutationFn: (payload) => updateCampaignPost(id, payload),
    });
};
