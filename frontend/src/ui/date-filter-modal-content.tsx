import { useState } from 'react';

import { CustomButton, DateTimePicker, FloatingLabelInput, Portal } from '.';

import CalenderIcon from '../assets/images/svgs/calender.svg';

interface DateFilterModalContentProps {
    onApplyFilter: (startDate: string, endDate: string) => void;
}

const DateFilterModalContent = ({
    onApplyFilter,
}: DateFilterModalContentProps) => {
    const [showStartDatePicker, setShowStartDatePicker] = useState(false);
    const [showEndDatePicker, setShowEndDatePicker] = useState(false);
    const [startDate, setStartDate] = useState<string>();
    const [endDate, setEndDate] = useState<string>();

    return (
        <div className="space-y-4 mt-5">
            <FloatingLabelInput
                disabled={true}
                name="Start Date"
                label="Start Date"
                value={startDate}
                labelBackground="#FFFFFF"
                suffixIcon={
                    <button
                        className="relative"
                        onClick={() =>
                            setShowStartDatePicker(!showStartDatePicker)
                        }
                    >
                        <img src={CalenderIcon} alt="calender icon" />
                    </button>
                }
            />

            {showStartDatePicker && (
                <Portal>
                    <DateTimePicker
                        onSelectDate={(date) => {
                            setStartDate(date);
                            setShowStartDatePicker(false);
                        }}
                        onCancel={() => setShowStartDatePicker(false)}
                    />
                </Portal>
            )}
            <FloatingLabelInput
                disabled={true}
                name="End Date"
                label="End Date"
                value={endDate}
                labelBackground="#FFFFFF"
                suffixIcon={
                    <button
                        className="relative"
                        onClick={() => setShowEndDatePicker(!showEndDatePicker)}
                    >
                        <img src={CalenderIcon} alt="calender icon" />
                    </button>
                }
            />
            {showEndDatePicker && (
                <Portal>
                    <DateTimePicker
                        onSelectDate={(date) => {
                            setEndDate(date);
                            setShowEndDatePicker(false);
                        }}
                        onCancel={() => setShowEndDatePicker(false)}
                    />
                </Portal>
            )}
            <CustomButton
                className="w-full"
                onClick={() => onApplyFilter(startDate, endDate)}
            >
                Apply Filter
            </CustomButton>
        </div>
    );
};

export default DateFilterModalContent;
