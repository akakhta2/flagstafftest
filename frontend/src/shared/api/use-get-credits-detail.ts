import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { ApiEndpoints, ErrorContract, QueryKeys } from '..';
import { baseAPIService } from '../../services/base-api.service';

interface CreditsDetailResponse {
    total: number;
    remaining: number;
}

const getCreditsDetail = async (): Promise<CreditsDetailResponse> => {
    const { data } = await baseAPIService.get<CreditsDetailResponse>(
        ApiEndpoints.GET_CREDITS_DETAIL,
        {}
    );
    return data;
};

export const useGetCreditsDetail = () => {
    return useQuery<CreditsDetailResponse, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_CREDITS_DETAIL] as const,
        queryFn: () => getCreditsDetail(),
        staleTime: 0,
        refetchOnWindowFocus: false,
        retry: false,
    });
};
