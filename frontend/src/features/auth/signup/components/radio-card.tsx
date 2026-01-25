import clsx from "clsx";

interface RadioCardProps {
  id: string;
  label: string;
  description?: string;
  value: string | number;
  checked: boolean;
  onChange: (value: string | number) => void;
}

export const RadioCard = ({
  id,
  label,
  description,
  value,
  checked,
  onChange,
}: Readonly<RadioCardProps>) => {
  return (
    <label
      htmlFor={id}
      className={clsx(
        "flex items-center gap-3 p-4 border rounded-xl transition-all select-none cursor-pointer border-[#545BD16B] hover:border-[#3C4194]",
      )}
    >
      <input
        id={id}
        type="radio"
        name="radio-card"
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="absolute opacity-0 pointer-events-none"
      />

      <span
        className={clsx(
          "flex items-center justify-center w-5 h-5 rounded-full border-2",
          checked ? "border-[#3C4194]" : "border-[#00000099]"
        )}
      >
        {checked && <span className="w-3 h-3 bg-[#3C4194] rounded-full" />}
      </span>

      <div className="flex flex-col">
        <p className="text-base font-medium text-[#000000DE]">{label}</p>
        {description && (
          <p className="text-sm text-[#00000099]">{description}</p>
        )}
      </div>
    </label>
  );
};
