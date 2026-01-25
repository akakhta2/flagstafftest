import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { ScheduleFilter, SchedulerEvent } from '../scheduler.types';
import { ApiEndpoints, ErrorContract, QueryKeys } from '../../../shared';
import { baseAPIService } from '../../../services/base-api.service';

const getSchedules = async (
    filters: ScheduleFilter
): Promise<Array<SchedulerEvent>> => {
    const { data } = await baseAPIService.get<Array<SchedulerEvent>>(
        `${ApiEndpoints.GET_ALL_SCHEDULE}/${filters.accountId}/`,
        {}
    );
    return data;
};

export const useGetSchedules = (filters: ScheduleFilter) => {
    const { accountId } = filters;

    return useQuery<Array<SchedulerEvent>, AxiosError<ErrorContract>>({
        queryKey: [QueryKeys.GET_SCHEDULES, accountId] as const,
        queryFn: () => getSchedules(filters),
        staleTime: 0,
        refetchOnWindowFocus: false,
        retry: false,
        enabled: !!accountId,
    });
};
