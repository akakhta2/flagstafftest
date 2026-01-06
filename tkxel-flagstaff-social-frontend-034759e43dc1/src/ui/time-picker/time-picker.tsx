import clsx from "clsx";

interface TimePickerProps {
  hour: number;
  minute: number;
  ampm: "AM" | "PM";
  onHourChange: (value: number) => void;
  onMinuteChange: (value: number) => void;
  onAmPmChange: (value: "AM" | "PM") => void;
}

export const TimePicker = ({
  hour,
  minute,
  ampm,
  onHourChange,
  onMinuteChange,
  onAmPmChange,
}: Readonly<TimePickerProps>) => {
  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = Array.from({ length: 12 }, (_, i) => i * 5);

  return (
    <div className="flex">

      <div className="flex flex-col overflow-y-auto scrollbar-hide max-h-[350px] w-[50px] text-center text-base text-[#263238] px-1 border-r">
        {hours.map((h) => (
          <button
            key={h}
            onClick={() => onHourChange(h)}
            className={clsx(
              "py-2 text-sm rounded",
              h === hour && "bg-[#F4F4F4] text-black font-medium"
            )}
          >
            {h.toString().padStart(2, "0")}
          </button>
        ))}
      </div>

      <div className="flex flex-col scrollbar-hide overflow-y-auto max-h-[350px] w-[50px] text-center text-base  text-[#263238] px-1 border-r">
        {minutes.map((m) => (
          <button
            key={m}
            onClick={() => onMinuteChange(m)}
            className={clsx(
              "py-2 text-sm rounded",
              m === minute && "bg-[#F4F4F4] text-black font-medium"
            )}
          >
            {m.toString().padStart(2, "0")}
          </button>
        ))}
      </div>

      <div className="flex flex-col overflow-y-auto  scrollbar-hide max-h-[388px] w-[50px] text-base text-center text-[#263238] px-1">
        {["AM", "PM"].map((p) => (
          <button
            key={p}
            onClick={() => onAmPmChange(p as "AM" | "PM")}
            className={clsx(
              "py-2 text-sm rounded",
              p === ampm && "bg-[#F4F4F4] text-black font-medium"
            )}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
};
