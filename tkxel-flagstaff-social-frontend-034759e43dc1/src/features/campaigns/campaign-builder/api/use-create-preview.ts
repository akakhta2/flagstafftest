import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../../shared';
import {
    CampaignSuggestion,
    CreatePreviewPayload,
} from '../campaign-builder.types';

const createPreview = async (
    payload: CreatePreviewPayload
): Promise<CampaignSuggestion> => {
    if (!payload?.account_id) {
        throw new Error('Account Id is missing when creating prompt.');
    }

    const { data } = await baseAPIService.post<
        CampaignSuggestion,
        CreatePreviewPayload
    >(ApiEndpoints.CREATE_CAMPAIGN_PREVIEW, payload);

    return data;
};

export const useCreatePreview = () => {
    return useMutation<
        CampaignSuggestion,
        AxiosError<ErrorContract>,
        CreatePreviewPayload
    >({
        mutationFn: (payload) => createPreview(payload),
    });
};
