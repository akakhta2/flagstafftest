import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import {
    ApiEndpoints,
    ENDPOINT_STALE_TIME,
    ErrorContract,
    QueryKeys,
} from '../../../shared';
import {
    TeamManagementFilters,
    TeamMembersResponse,
} from '../team-management.types';

const getTeamMembers = async (
    filters: TeamManagementFilters
): Promise<TeamMembersResponse> => {
    const params = filters as unknown as Record<
        string,
        string | number | boolean | undefined
    >;

    const { data } = await baseAPIService.get<TeamMembersResponse>(
        ApiEndpoints.GET_TEAM_MEMBERS,
        params
    );
    return data;
};

export const useGetTeamMembers = (filters: TeamManagementFilters) => {
    const { search, status, pageNumber, pageSize, archived } = filters;

    return useQuery<TeamMembersResponse, AxiosError<ErrorContract>>({
        queryKey: [
            QueryKeys.GET_TEAM_MEMBERS,
            search,
            status,
            pageNumber,
            pageSize,
            archived,
        ] as const,
        queryFn: () => getTeamMembers(filters),
        staleTime: ENDPOINT_STALE_TIME,
        refetchOnWindowFocus: false,
        retry: false,
    });
};
