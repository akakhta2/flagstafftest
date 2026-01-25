import { useMutation } from '@tanstack/react-query';

import { AxiosError } from 'axios';

import {
    ApiEndpoints,
    ErrorContract,
    SelectSubscriptionPlanPayload,
} from '../../../../shared';
import { baseAPIService } from '../../../../services/base-api.service';

export interface SelectSubscriptionPlanResponse {
    plan_id: string;
    plan_name: string;
    price_per_month: number;
    price_per_year: number;
    features: Array<string>;
}

const selectSubscriptionPlan = async (
    userData: SelectSubscriptionPlanPayload
): Promise<SelectSubscriptionPlanResponse> => {
    const { data } = await baseAPIService.post<
        SelectSubscriptionPlanResponse,
        SelectSubscriptionPlanPayload
    >(ApiEndpoints.SELECT_SUBSCRIPTION_PLAN, userData);
    return data;
};

export const useSelectSubscriptionPlan = () => {
    return useMutation<
        SelectSubscriptionPlanResponse,
        AxiosError<ErrorContract>,
        SelectSubscriptionPlanPayload
    >({
        mutationFn: selectSubscriptionPlan,
    });
};
