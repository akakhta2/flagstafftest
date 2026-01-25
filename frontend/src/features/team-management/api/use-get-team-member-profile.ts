import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import {
    ApiEndpoints,
    ENDPOINT_STALE_TIME,
    ErrorContract,
    QueryKeys,
} from '../../../shared';
import { TeamMemberProfileData } from '../team-management.types';

const getTeamMemberProfileData = async (
    id: number
): Promise<TeamMemberProfileData> => {
    const { data } = await baseAPIService.get<TeamMemberProfileData>(
        `${ApiEndpoints.GET_TEAM_MEMBER_PROFILE_DATA}${id}`,
        {}
    );
    return data;
};

export const useGetTeamMemberProfileData = (id: number) => {
    return useQuery<TeamMemberProfileData, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_TEAM_MEMBER_PROFILE_DATA, id] as const,
        queryFn: () => getTeamMemberProfileData(id),
        staleTime: ENDPOINT_STALE_TIME,
        refetchOnWindowFocus: false,
        retry: false,
    });
};
