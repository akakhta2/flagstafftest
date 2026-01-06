import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract, QueryKeys } from '../../../shared';

const getSuggestions = async (): Promise<string> => {
    const { data } = await baseAPIService.get<string>(
        `${ApiEndpoints.PLAYGROUND}/twitter-post/suggestions/`
    );
    return data;
};

export const useGetSuggestions = (options?: { enabled?: boolean }) => {
    return useQuery<string, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_VERSION_HISTORY] as const,
        queryFn: () => getSuggestions(),
        refetchOnWindowFocus: false,
        retry: false,
        enabled: options?.enabled,
    });
};
