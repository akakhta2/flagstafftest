import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { ApiEndpoints, ErrorContract, QueryKeys } from '../../../shared';
import { baseAPIService } from '../../../services/base-api.service';
import { SubscriptionsAndPaymentResponse } from '../settings.types';

const getSubscriptionsAndPayment =
    async (): Promise<SubscriptionsAndPaymentResponse> => {
        const { data } =
            await baseAPIService.get<SubscriptionsAndPaymentResponse>(
                ApiEndpoints.GET_SUBSCRIPTION_AND_PAYMENT
            );
        return data;
    };

export const useGetSubscriptionsAndPayments = () => {
    return useQuery<SubscriptionsAndPaymentResponse, AxiosError<ErrorContract>>(
        {
            queryKey: [QueryKeys.GET_SUBSCRIPTIONS_AND_PAYMENT] as const,
            queryFn: () => getSubscriptionsAndPayment(),
            staleTime: 0,
            refetchOnWindowFocus: false,
            retry: false,
        }
    );
};
