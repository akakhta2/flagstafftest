import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
    SchedulerCalendar,
    SchedulerEventModal,
    SchedulerHeader,
} from './components';
import { SchedulerProvider, useScheduler } from './providers/scheduler-context';
import { SocialAccountService } from '../../services';
import { getPlatformIcon, useGetConnectedSocialAccounts } from '../../shared';
import { ConnectSocialAccountsModal, Loader, SelectOption } from '../../ui';
import { ScheduleFilter } from './scheduler.types';
import { useGetSchedules } from './api';
import toastHelper from '../../lib/tostify.helper';

const SchedulerContent = () => {
    const prevNormalizedRef = useRef([]);
    const { setEvents } = useScheduler();

    const [filters, setFilters] = useState<ScheduleFilter>({
        accountId: SocialAccountService.getSelectedAccount()?.id ?? null,
    });
    const [connectedAccounts, setConnectedAccounts] = useState<SelectOption[]>(
        []
    );

    const {
        data = [],
        isLoading,
        error,
        isError,
        isFetching,
    } = useGetConnectedSocialAccounts();
    const {
        data: schedules = [],
        isLoading: isSchedulesLoading,
        isFetching: isSchedulesFetching,
        isError: isSchedulesError,
        error: schedulesError,
    } = useGetSchedules(filters);

    const normalizedEvents = useMemo(() => {
        if (!schedules) return [];

        return schedules.map((ev) => {
            const start = new Date(ev.start);
            const end = new Date(ev.end);
            const sameTime = start.getTime() === end.getTime();

            if (ev.type === 'campaign') {
                return {
                    ...ev,
                    start,
                    end: new Date(start.getTime() + 30 * 60 * 1000),
                    allDay: false,
                    extendedProps: {
                        ...ev, // Keep all original properties
                        originalStart: ev.start, // Original from API
                        originalEnd: ev.end, // Original from API
                    },
                };
            }

            if (ev.type === 'post' && sameTime) {
                return {
                    ...ev,
                    start,
                    end: new Date(start.getTime() + 30 * 60 * 1000),
                    allDay: false,
                    extendedProps: {
                        ...ev,
                        originalStart: ev.start,
                        originalEnd: ev.end,
                    },
                };
            }

            return {
                ...ev,
                start,
                end,
                allDay: false,
            };
        });
    }, [schedules]);

    const handleAccountChange = useCallback(
        (value: number) => {
            const selectedAccount = data.find(
                (account) => account.id === value
            );
            if (!selectedAccount) return;
            SocialAccountService.setSelectedAccount(selectedAccount);
            setFilters((prev) => ({ ...prev, accountId: value }));
        },
        [data]
    );

    useEffect(() => {
        if (
            !isLoading &&
            !isFetching &&
            Array.isArray(data) &&
            data.length > 0
        ) {
            const connected: SelectOption[] = [];
            for (const account of data) {
                connected.push({
                    label: account.account_holder_name,
                    value: account.id,
                    imageUrl: getPlatformIcon(account.social_platform),
                    imageAlt: account.social_platform,
                    socialAccountUserName: account.social_username,
                });
            }
            setConnectedAccounts(connected);
            const connectedAccount = SocialAccountService.getSelectedAccount();
            setFilters((prev) => ({
                ...prev,
                accountId: connectedAccount?.id ?? data[0].id,
            }));
            if (!connectedAccount) {
                SocialAccountService.setSelectedAccount(data[0]);
            }
        }
    }, [data, isLoading, isFetching]);

    useEffect(() => {
        if (
            JSON.stringify(prevNormalizedRef.current) !==
            JSON.stringify(normalizedEvents)
        ) {
            prevNormalizedRef.current = normalizedEvents;
            setEvents(normalizedEvents);
        }
    }, [normalizedEvents, setEvents]);

    useEffect(() => {
        if (isError && error) {
            const detail =
                error?.response?.data?.detail ??
                'Unable to get Connected Social Accounts';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    useEffect(() => {
        if (isSchedulesError && schedulesError) {
            const detail =
                schedulesError?.response?.data?.detail ??
                'Unable to get Schedules';
            toastHelper.error(detail);
        }
    }, [isSchedulesError, schedulesError]);

    if (isLoading || isFetching || isSchedulesLoading || isSchedulesFetching) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader />
            </div>
        );
    }

    if (Array.isArray(data) && data.length === 0) {
        return <ConnectSocialAccountsModal />;
    }

    return (
        <>
            <SchedulerHeader
                accounts={connectedAccounts ?? []}
                onChangeAccount={handleAccountChange}
            />
            <SchedulerCalendar />
            <SchedulerEventModal />
        </>
    );
};

const Scheduler = () => {
    return (
        <SchedulerProvider>
            <div className="p-6">
                <SchedulerContent />
            </div>
        </SchedulerProvider>
    );
};

export default Scheduler;
