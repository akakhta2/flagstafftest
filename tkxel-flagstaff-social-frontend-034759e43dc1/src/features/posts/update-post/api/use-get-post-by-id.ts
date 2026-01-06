import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract, QueryKeys } from '../../../../shared';
import { PostBySessionIdResponse } from '../../../post-builder/post-builder.types';

const getPostById = async (
    sessionId: number,
    tweetId: number
): Promise<PostBySessionIdResponse> => {
    const { data } = await baseAPIService.get<PostBySessionIdResponse>(
        `${ApiEndpoints.PLAYGROUND}/session/${sessionId}/tweet/${tweetId}/details/`
    );
    return data;
};

export const useGetPostById = (sessionId: number, tweetId: number) => {
    return useQuery<PostBySessionIdResponse, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_POST_BY_ID, sessionId, tweetId] as const,
        queryFn: () => getPostById(sessionId, tweetId),
        staleTime: 0,
        refetchOnWindowFocus: false,
        retry: false,
        enabled: !!sessionId,
    });
};
