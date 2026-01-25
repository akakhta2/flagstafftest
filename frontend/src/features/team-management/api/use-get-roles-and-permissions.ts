import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import {
    ApiEndpoints,
    ENDPOINT_STALE_TIME,
    ErrorContract,
    QueryKeys,
} from '../../../shared';
import { RolesAndPermissionsResponse } from '../team-management.types';

const getRolesAndPermissions =
    async (): Promise<RolesAndPermissionsResponse> => {
        const { data } = await baseAPIService.get<RolesAndPermissionsResponse>(
            ApiEndpoints.GET_ROLES_AND_PERMISSIONS,
            {}
        );
        return data;
    };

export const useGetRolesAndPermissions = () => {
    return useQuery<RolesAndPermissionsResponse, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_ROLES_AND_PERMISSIONS] as const,
        queryFn: () => getRolesAndPermissions(),
        staleTime: ENDPOINT_STALE_TIME,
        refetchOnWindowFocus: false,
        retry: false,
    });
};
