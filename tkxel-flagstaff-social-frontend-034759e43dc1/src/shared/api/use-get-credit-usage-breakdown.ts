import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { ApiEndpoints, ErrorContract, QueryKeys } from '..';
import { baseAPIService } from '../../services/base-api.service';

export interface CreditUsageBreakdownFilters {
    startDate: string;
    endDate: string;
}

export type CreditUsage = {
    total: number;
    remaining: number;
};

export type CreditUsageHistory = {
    activity: string;
    user: string;
    credit_spend: string;
    date: Date;
};

interface CreditUsageBreakdownResponse {
    credits_usage: CreditUsage;
    history_records: CreditUsageHistory[];
}

const getCreditUsageBreakdown = async (
    filters: CreditUsageBreakdownFilters
) => {
    const params = filters as unknown as Record<
        string,
        string | number | boolean | undefined
    >;
    const { data } = await baseAPIService.get<CreditUsageBreakdownResponse>(
        ApiEndpoints.GET_CREDIT_USAGE_BREAKDOWN,
        params
    );
    return data;
};

export const useGetCreditUsageBreakdown = (
    filters: CreditUsageBreakdownFilters
) => {
    const { startDate, endDate } = filters;

    return useQuery<CreditUsageBreakdownResponse, AxiosError<ErrorContract>>({
        queryKey: [
            QueryKeys.GET_CREDIT_USAGE_BREAKDOWN,
            startDate,
            endDate,
        ] as const,
        queryFn: () => getCreditUsageBreakdown(filters),
        refetchOnWindowFocus: false,
        staleTime: 0,
        retry: false,
    });
};
