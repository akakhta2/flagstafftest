import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import {
    ApiEndpoints,
    ConnectedSocialAccount,
    ENDPOINT_STALE_TIME,
    ErrorContract,
    QueryKeys,
} from '..';
import { baseAPIService } from '../../services/base-api.service';

const getConnectedSocialAccounts = async (): Promise<
    ConnectedSocialAccount[]
> => {
    const { data } = await baseAPIService.get<ConnectedSocialAccount[]>(
        ApiEndpoints.GET_CONNECTED_SOCIAL_ACCOUNTS,
        {}
    );
    return data;
};

export const useGetConnectedSocialAccounts = () => {
    return useQuery<ConnectedSocialAccount[], AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_CONNECTED_SOCIAL_ACCOUNTS] as const,
        queryFn: () => getConnectedSocialAccounts(),
        staleTime: ENDPOINT_STALE_TIME,
        refetchOnWindowFocus: false,
        retry: false,
    });
};
