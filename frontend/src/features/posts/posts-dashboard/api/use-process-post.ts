import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../../shared';
import {
    ProcessPostPayload,
    ProcessPostResponse,
} from '../posts-dashboard.types';

const processPost = async (
    id: number,
    payload: ProcessPostPayload
): Promise<ProcessPostResponse> => {
    const { data } = await baseAPIService.post<
        ProcessPostResponse,
        ProcessPostPayload
    >(`${ApiEndpoints.PLAYGROUND}/twitter-post/${id}/process/`, payload);

    return data;
};

export const useProcessPost = (id: number) => {
    return useMutation<
        ProcessPostResponse,
        AxiosError<ErrorContract>,
        ProcessPostPayload
    >({
        mutationFn: (payload) => processPost(id, payload),
    });
};
