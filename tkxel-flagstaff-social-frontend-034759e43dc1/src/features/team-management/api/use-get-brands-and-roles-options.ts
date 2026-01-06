import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import {
    ApiEndpoints,
    ENDPOINT_STALE_TIME,
    ErrorContract,
    QueryKeys,
} from '../../../shared';
import { BrandsAndRolesResponse } from '../team-management.types';

const getBrandsAndRolesOptions = async (): Promise<BrandsAndRolesResponse> => {
    const { data } = await baseAPIService.get<BrandsAndRolesResponse>(
        ApiEndpoints.GET_BRANDS_AND_ROLES_OPTIONS,
        {}
    );
    return data;
};

export const useGetBrandsAndRolesOptions = () => {
    return useQuery<BrandsAndRolesResponse, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_BRANDS_AND_ROLES_OPTIONS] as const,
        queryFn: () => getBrandsAndRolesOptions(),
        staleTime: ENDPOINT_STALE_TIME,
        refetchOnWindowFocus: false,
        retry: false,
    });
};
