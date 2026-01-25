import { useCallback, useMemo, useState } from 'react';

import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';

import { CustomButton, CustomCalendarHeader, TimePicker } from '..';
import { formatAndValidateDateTime } from '../../lib';

interface DateTimePickerProps {
    defaultDate?: Date;
    onSelectDate?: (date: string) => void;
    onCancel?: () => void;
}

export const DateTimePicker = ({
    onSelectDate,
    onCancel,
    defaultDate = new Date(),
}: Readonly<DateTimePickerProps>) => {
    const [selectedDate, setSelectedDate] = useState<Date>(defaultDate);
    const [month, setMonth] = useState<Date>(defaultDate);
    const [hour, setHour] = useState(1);
    const [minute, setMinute] = useState(0);
    const [amPm, setAmPm] = useState<'AM' | 'PM'>('AM');

    const today = useMemo(() => new Date(), []);

    const handleSelectDate = useCallback((date?: Date) => {
        if (date) {
            setSelectedDate(date);
            setMonth(date);
        }
    }, []);

    const handleDateSelection = useCallback(() => {
        const { dateString: finalDateString } = formatAndValidateDateTime(
            selectedDate,
            hour,
            minute,
            amPm
        );
        onSelectDate?.(finalDateString);
    }, [amPm, hour, minute, onSelectDate, selectedDate]);

    return (
        <div
            className="fixed bg-white z-10 p-8 shadow-lg rounded-lg"
            style={{
                top: '160px',
                left: '50%',
                transform: 'translateX(-50%)',
            }}
        >
            <div className="flex border-b pb-5">
                <div className="flex-1 border-r pr-5">
                    <CustomCalendarHeader
                        currentMonth={month}
                        selectedDate={selectedDate}
                        onMonthChange={setMonth}
                        onToday={() => {
                            const today = new Date();
                            setMonth(today);
                            setSelectedDate(today);
                        }}
                    />

                    <DayPicker
                        mode="single"
                        disabled={(date) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            return date > today;
                        }}
                        hideNavigation
                        month={month}
                        onMonthChange={setMonth}
                        selected={selectedDate}
                        onSelect={handleSelectDate}
                        modifiersClassNames={{
                            selected: 'bg-[#3C4194] text-white rounded-full',
                            today: `${selectedDate.getDate() === today.getDate() ? 'text-white' : 'text-[#3C4194]'}`,
                        }}
                    />
                </div>

                <TimePicker
                    hour={hour}
                    minute={minute}
                    ampm={amPm}
                    onHourChange={setHour}
                    onMinuteChange={setMinute}
                    onAmPmChange={setAmPm}
                />
            </div>
            <div className="flex gap-3 justify-end items-center pt-3">
                <div>
                    <CustomButton
                        variant="outlineNoBorder"
                        onClick={() => onCancel?.()}
                    >
                        Cancel
                    </CustomButton>
                </div>
                <div>
                    <CustomButton onClick={handleDateSelection}>
                        Done
                    </CustomButton>
                </div>
            </div>
        </div>
    );
};
