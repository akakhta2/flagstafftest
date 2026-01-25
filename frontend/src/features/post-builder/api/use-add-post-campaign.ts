import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import { useCreatePost } from '../providers/post-builder-context';
import {
    AddPostCampaign,
    CreateTwitterPostResponse,
} from '../post-builder.types';

const addPostCampaign = async (
    versionId: number,
    payload: AddPostCampaign
): Promise<CreateTwitterPostResponse> => {
    if (!versionId) {
        throw new Error('Version Id is missing when creating twitter post.');
    }

    const { data } = await baseAPIService.post<
        CreateTwitterPostResponse,
        AddPostCampaign
    >(`${ApiEndpoints.ADD_POST_CAMPAIGN}/${versionId}/`, payload);

    return data;
};

export const useAddPostCampaign = () => {
    const { selectedResponse } = useCreatePost();

    return useMutation<
        CreateTwitterPostResponse,
        AxiosError<ErrorContract>,
        AddPostCampaign
    >({
        mutationFn: (payload) => addPostCampaign(selectedResponse?.id, payload),
    });
};
