import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract, QueryKeys } from '../../../../shared';
import { Campaign, PostsFilter } from '../campaigns-dashboard.types';
import { cleanFilters } from '../../../../lib';

const getCampaigns = async (filters: PostsFilter): Promise<Array<Campaign>> => {
    const params = cleanFilters(filters);

    const { data } = await baseAPIService.get<Array<Campaign>>(
        ApiEndpoints.GET_ALL_CAMPAIGNS,
        params as unknown as Record<string, string | number | boolean>
    );
    return data;
};

export const useGetCampaigns = (filters: PostsFilter) => {
    const { status, account_id } = filters;

    return useQuery<Array<Campaign>, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_CAMPAIGNS, status, account_id] as const,
        queryFn: () => getCampaigns(filters),
        staleTime: 0,
        refetchOnWindowFocus: false,
        retry: false,
        enabled: !!account_id,
    });
};
