import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import {
    RevisePostResponse,
    ReviseTwitterPostPayload,
} from '../post-builder.types';

const reviseTwitterPost = async (
    id: number,
    payload: ReviseTwitterPostPayload
): Promise<RevisePostResponse> => {
    const { data } = await baseAPIService.put<
        RevisePostResponse,
        ReviseTwitterPostPayload
    >(`${ApiEndpoints.REVISE_TWITTER_POST}/${id}/`, payload);

    return data;
};

export const useReviseTwitterPost = (id: number) => {
    return useMutation<
        RevisePostResponse,
        AxiosError<ErrorContract>,
        ReviseTwitterPostPayload
    >({
        mutationFn: (payload) => reviseTwitterPost(id, payload),
    });
};
