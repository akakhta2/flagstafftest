import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract, QueryKeys } from '../../../../shared';
import { CampaignDetailResponse } from '../campaign-detail.types';

const getCampaignDetail = async (
    id: number
): Promise<CampaignDetailResponse> => {
    const { data } = await baseAPIService.get<CampaignDetailResponse>(
        `${ApiEndpoints.CREATE_CAMPAIGN}/${id}/posts/`
    );
    return data;
};

export const useGetCampaignDetail = (id: number) => {
    return useQuery<CampaignDetailResponse, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_CAMPAIGN_DETAIL, id] as const,
        queryFn: () => getCampaignDetail(id),
        staleTime: 0,
        refetchOnWindowFocus: false,
        retry: false,
    });
};
