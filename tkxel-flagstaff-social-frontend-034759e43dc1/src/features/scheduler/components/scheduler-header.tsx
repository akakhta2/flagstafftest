import { useCallback } from 'react';

import { format } from 'date-fns';

import { useScheduler } from '../providers/scheduler-context';
import { SocialAccountService } from '../../../services';
import { CustomButton, SelectOption } from '../../../ui';

import ChevronLeft from '../../../assets/images/svgs/chevron-left.svg';
import ChevronRight from '../../../assets/images/svgs/chevron-right.svg';
import Avatar from '../../../assets/images/svgs/avatar.svg';
import Chevron from '../../../assets/images/svgs/chevron-down.svg';

type ViewType = 'month' | 'week' | 'day';

interface SchedulerHeaderProps {
    accounts: SelectOption[];
    onChangeAccount?: (accountId: number) => void;
}

export const SchedulerHeader = ({
    accounts,
    onChangeAccount,
}: Readonly<SchedulerHeaderProps>) => {
    const selected = SocialAccountService.getSelectedAccount();
    const selectedIndex = accounts.findIndex((a) => a.value === selected?.id);
    const { calendarRef, viewType, setViewType, currentDate, setCurrentDate } =
        useScheduler();

    const switchAccount = useCallback(
        (direction: 'up' | 'down') => {
            if (!accounts.length) return;

            let newIndex =
                direction === 'up' ? selectedIndex - 1 : selectedIndex + 1;

            if (newIndex < 0) newIndex = accounts.length - 1;
            if (newIndex >= accounts.length) newIndex = 0;

            const newAccount = accounts[newIndex];

            onChangeAccount?.(Number(newAccount.value));
        },
        [accounts, onChangeAccount, selectedIndex]
    );

    const goPrev = useCallback(() => {
        calendarRef.current?.getApi().prev();
        setCurrentDate(calendarRef.current?.getApi().getDate());
    }, [calendarRef, setCurrentDate]);

    const goNext = useCallback(() => {
        calendarRef.current?.getApi().next();
        setCurrentDate(calendarRef.current?.getApi().getDate());
    }, [calendarRef, setCurrentDate]);

    const goToday = useCallback(() => {
        calendarRef.current?.getApi().today();
        setCurrentDate(new Date());
    }, [calendarRef, setCurrentDate]);

    const changeView = useCallback(
        (view: ViewType) => {
            setViewType(view);
            calendarRef.current
                ?.getApi()
                .changeView(
                    view === 'month'
                        ? 'dayGridMonth'
                        : view === 'week'
                          ? 'dayGridWeek'
                          : 'dayGridDay'
                );
        },
        [calendarRef, setViewType]
    );

    return (
        <div className="flex items-center justify-between mb-3 mt-2">
            <div>
                {selected && (
                    <div className="flex items-center gap-2">
                        <img
                            src={selected.profile_image_url || Avatar}
                            className="inline-block w-10 h-10 rounded-full object-cover"
                        />

                        <div className="flex flex-col leading-tight">
                            <span className="text-lg font-bold">
                                {selected.social_username}
                            </span>
                        </div>

                        <div className="flex flex-col ml-1">
                            <button
                                onClick={() => switchAccount('up')}
                                className="p-1 hover:bg-gray-100 rounded"
                            >
                                <img
                                    src={Chevron}
                                    className="cursor-pointer rotate-180"
                                />
                            </button>
                            <button
                                onClick={() => switchAccount('down')}
                                className="p-1 hover:bg-gray-100 rounded"
                            >
                                <img src={Chevron} className="cursor-pointer" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-3">
                <div className="flex gap-4">
                    <p
                        className="text-[#263238] font-medium text-base before:content-[''] before:inline-block before:bg-[#03A9F4] 
    before:rounded-full before:h-[6px] before:w-[6px]
    before:mr-2 before:mb-[2px]"
                    >
                        Post
                    </p>
                    <p
                        className="text-[#263238] font-medium text-base before:content-[''] before:inline-block before:bg-[#2F0591] 
    before:rounded-full before:h-[6px] before:w-[6px]
    before:mr-2 before:mb-[2px]"
                    >
                        Campaign
                    </p>
                </div>

                <div className="flex gap-5">
                    <div>
                        {' '}
                        <button onClick={goPrev}>
                            <img src={ChevronLeft} alt="chevron-left" />
                        </button>
                    </div>
                    <div>
                        <button onClick={goNext}>
                            <img src={ChevronRight} alt="chevron-right" />
                        </button>
                    </div>
                    <p>{format(currentDate, 'MMMM yyyy')}</p>
                </div>

                <CustomButton onClick={goToday} variant="whiteBg">
                    Today
                </CustomButton>

                <select
                    value={viewType}
                    onChange={(e) => changeView(e?.target?.value as ViewType)}
                    className="border rounded px-3 py-2 min-w-24"
                >
                    <option value="month">Monthly</option>
                    <option value="week">Weekly</option>
                    <option value="day">Daily</option>
                </select>
            </div>
        </div>
    );
};
