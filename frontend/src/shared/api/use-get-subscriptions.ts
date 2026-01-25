import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { ApiEndpoints, ErrorContract, PlanName, QueryKeys } from '..';
import { baseAPIService } from '../../services/base-api.service';

export interface PlanDetail {
    plan_id: string;
    name: PlanName;
    planDescription: string;
    pricePerMonth: string;
    pricePerYear: string;
    featuresDescription: string;
    features: Array<string>;
}

const getSubscriptions = async (): Promise<Array<PlanDetail>> => {
    const { data } = await baseAPIService.get<Array<PlanDetail>>(
        ApiEndpoints.GET_SUBSCRIPTIONS
    );
    return data;
};

export const useGetSubscriptions = () => {
    return useQuery<Array<PlanDetail>, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_SUBSCRIPTIONS],
        queryFn: getSubscriptions,
        refetchOnWindowFocus: false,
    });
};
