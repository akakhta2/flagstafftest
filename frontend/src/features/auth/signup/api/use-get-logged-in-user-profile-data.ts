import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { LoggedInUserProfileData } from '../signup.types';
import {
    ApiEndpoints,
    ErrorContract,
    QueryKeys,
    ENDPOINT_STALE_TIME,
} from '../../../../shared';
import { baseAPIService } from '../../../../services/base-api.service';

const getLoggedInUserProfileData =
    async (): Promise<LoggedInUserProfileData> => {
        const { data } = await baseAPIService.get<LoggedInUserProfileData>(
            `${ApiEndpoints.GET_LOGGED_IN_USER_PROFILE_DATA}`,
            {}
        );
        return data;
    };

export const useGetLoggedInUserProfileData = () => {
    return useQuery<LoggedInUserProfileData, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_LOGGED_IN_USER_PROFILE_DATA] as const,
        queryFn: () => getLoggedInUserProfileData(),
        staleTime: ENDPOINT_STALE_TIME,
        refetchOnWindowFocus: false,
        retry: false,
    });
};
