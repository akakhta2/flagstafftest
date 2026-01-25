import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import { useCreatePost } from '../providers/post-builder-context';
import {
    CreateTwitterPostPayload,
    CreateTwitterPostResponse,
} from '../post-builder.types';

const createTwitterPost = async (
    versionId: number,
    payload: CreateTwitterPostPayload
): Promise<CreateTwitterPostResponse> => {
    if (!versionId) {
        throw new Error('Version Id is missing when creating twitter post.');
    }

    const { data } = await baseAPIService.post<
        CreateTwitterPostResponse,
        CreateTwitterPostPayload
    >(
        `${ApiEndpoints.PLAYGROUND}/version/${versionId}/publish/twitter/`,
        payload
    );

    return data;
};

export const useCreateTwitterPost = () => {
    const { selectedResponse } = useCreatePost();

    return useMutation<
        CreateTwitterPostResponse,
        AxiosError<ErrorContract>,
        CreateTwitterPostPayload
    >({
        mutationFn: (payload) =>
            createTwitterPost(selectedResponse?.id, payload),
    });
};
