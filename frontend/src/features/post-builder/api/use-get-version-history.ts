import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import {
    ApiEndpoints,
    ENDPOINT_STALE_TIME,
    ErrorContract,
    QueryKeys,
} from '../../../shared';
import { useCreatePost } from '../providers/post-builder-context';
import { Version } from '../post-builder.types';

const getVersionHistory = async (
    sessionId: number
): Promise<Array<Version>> => {
    const { data } = await baseAPIService.get<Array<Version>>(
        `${ApiEndpoints.PLAYGROUND}/session/${sessionId}/version-history/`
    );
    return data;
};

export const useGetVersionHistory = () => {
    const { postSessionId } = useCreatePost();

    return useQuery<Array<Version>, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_VERSION_HISTORY, postSessionId] as const,
        queryFn: () => getVersionHistory(postSessionId),
        staleTime: ENDPOINT_STALE_TIME,
        refetchOnWindowFocus: false,
        retry: false,
        enabled: !!postSessionId,
    });
};
