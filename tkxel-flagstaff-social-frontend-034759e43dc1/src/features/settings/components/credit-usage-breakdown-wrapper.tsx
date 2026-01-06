import { useCallback, useEffect, useState } from 'react';

import { CreditUsage, Loader } from '../../../ui';
import {
    CreditUsageBreakdownFilters,
    useGetCreditUsageBreakdown,
} from '../../../shared';
import toastHelper from '../../../lib/tostify.helper';

const CreditUsageBreakdownWrapper = () => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const { data, isLoading, isFetching, isError, error } =
        useGetCreditUsageBreakdown({
            startDate,
            endDate,
        });

    const handleFilterChange = useCallback(
        (filters: CreditUsageBreakdownFilters) => {
            setStartDate(filters?.startDate ?? '');
            setEndDate(filters?.endDate ?? '');
        },
        [setStartDate, setEndDate]
    );

    useEffect(() => {
        if (error && isError) {
            const detail =
                error?.response?.data?.detail ??
                'Unable to get credit usage breakdown';
            toastHelper.error(detail);
        }
    }, [error, isError]);

    if (isLoading || isFetching) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
                <Loader message="Loading Credit Usage Breakdown" />
            </div>
        );
    }

    const shouldShowContent =
        !isLoading && !isFetching && !isError && !error && data;

    return (
        shouldShowContent && (
            <CreditUsage
                credits={{
                    total: data?.credits_usage.total ?? 0,
                    remaining: data?.credits_usage.remaining ?? 0,
                }}
                records={data?.history_records ?? []}
                onHandleDateFilter={handleFilterChange}
            />
        )
    );
};

export default CreditUsageBreakdownWrapper;
