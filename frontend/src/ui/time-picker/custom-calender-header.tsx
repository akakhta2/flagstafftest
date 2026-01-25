import { CustomButton } from "../custom-button";

interface CustomCalendarHeaderProps {
  currentMonth: Date;
  selectedDate: Date;
  onMonthChange: (date: Date) => void;
  onToday: () => void;
}

export const CustomCalendarHeader = ({
  currentMonth,
  selectedDate,
  onMonthChange,
  onToday,
}: CustomCalendarHeaderProps) => {
  const monthName = currentMonth.toLocaleString("default", { month: "long" });
  const year = currentMonth.getFullYear();

  const handlePrev = () => {
    const prev = new Date(currentMonth);
    prev.setMonth(currentMonth.getMonth() - 1);
    onMonthChange(prev);
  };

  const handleNext = () => {
    const next = new Date(currentMonth);
    next.setMonth(currentMonth.getMonth() + 1);
    onMonthChange(next);
  };

  const formattedDate = selectedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="flex flex-col items-center gap-3">

      <div className="flex items-center justify-between w-full px-2">
        <button type="button" onClick={handlePrev} className="p-1 rounded-full">
          <span className="text-[20px] text-[#344054]">{'<'}</span>
        </button>

        <div className="text-base font-medium text-[#344054] leading-6 text-center flex-1">
          {monthName} {year}
        </div>

        <button type="button" onClick={handleNext} className="p-1 rounded-full">
          <span className="text-[20px] text-[#344054]">{'>'}</span>
        </button>
      </div>

      <div className="flex gap-2 w-full">
        <input
          type="text"
          readOnly
          value={formattedDate}
          className="border border-gray-300 rounded-md text-sm px-2 py-1 w-full text-center bg-white cursor-default select-none"
        />
        <CustomButton
          type="button"
          variant="outline"
          onClick={onToday}
        >
          Today
        </CustomButton>
      </div>
    </div>
  );
};
