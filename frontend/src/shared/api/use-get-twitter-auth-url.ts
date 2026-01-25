import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { useStorage } from '../providers/storage-provider';
import { ApiEndpoints, ErrorContract, QueryKeys, StorageKeys } from '..';
import { baseAPIService } from '../../services/base-api.service';
import { twitterAuthVersion } from '../../lib';

export interface TwitterAuthUrlResponse {
    auth_url: string;
    state: string;
    code_verifier: string;
}

const getTwitterAuthUrl = async (): Promise<TwitterAuthUrlResponse> => {
    const { data } = await baseAPIService.get<TwitterAuthUrlResponse>(
        twitterAuthVersion() === '1.0.0'
            ? ApiEndpoints.GET_TWITTER_AUTH_URL_OAUTH1
            : ApiEndpoints.GET_TWITTER_AUTH_URL
    );
    return data;
};

export const useGetTwitterAuthUrl = () => {
    const { getItem } = useStorage();
    const savedConnectedAccount = getItem(StorageKeys.CONNECTED_ACCOUNT);

    return useQuery<TwitterAuthUrlResponse, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_TWITTER_AUTH_URL],
        queryFn: getTwitterAuthUrl,
        enabled: !savedConnectedAccount,
        retry: false,
    });
};
