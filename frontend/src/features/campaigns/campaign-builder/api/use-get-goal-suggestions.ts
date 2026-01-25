import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import {
    ApiEndpoints,
    ENDPOINT_STALE_TIME,
    ErrorContract,
    QueryKeys,
} from '../../../../shared';

const getGoalSuggestions = async (): Promise<{
    suggestions: Array<string>;
}> => {
    const { data } = await baseAPIService.get<{ suggestions: Array<string> }>(
        ApiEndpoints.GOAL_SUGGESTIONS
    );
    return data;
};

export const useGetGoalSuggestions = () => {
    return useQuery<{ suggestions: Array<string> }, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_GOAL_SUGGESTIONS] as const,
        queryFn: () => getGoalSuggestions(),
        staleTime: ENDPOINT_STALE_TIME,
        refetchOnWindowFocus: false,
        retry: false,
    });
};
