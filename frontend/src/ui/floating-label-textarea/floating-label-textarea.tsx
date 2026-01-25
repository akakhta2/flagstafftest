import {
  forwardRef,
  TextareaHTMLAttributes,
} from "react";

import clsx from "clsx";

interface FloatingLabelTextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  name: string;
  className?: string;
  error?: string;
  rows?: number;
}

export const FloatingLabelTextarea = forwardRef<
  HTMLTextAreaElement,
  FloatingLabelTextareaProps
>(({ label, name, className = "", error, rows = 4, ...rest }, ref) => {
  return (
    <div className="relative w-full">
      <textarea
        id={name}
        name={name}
        ref={ref}
        placeholder=" " // needed for :placeholder-shown trick
        {...rest}
        className={clsx(
          "peer w-full border rounded-lg px-3 pt-5 pb-2 text-gray-700 bg-transparent placeholder-transparent focus:ring-1 focus:outline-none transition-all resize-none",
          error
            ? "border-red-500 focus:ring-red-500"
            : "border-[#545BD13B] hover:border-[#3C4194] focus:border-[#3C4194] focus:ring-[#3C4194]",
          className
        )}
        rows={rows}
      />
      <label
        htmlFor={name}
        className={clsx(
          "absolute left-3 text-gray-400 text-sm transition-all",
          "peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400",
          "peer-focus:-top-[7px] peer-focus:text-xs peer-focus:text-[#00000099] peer-focus:bg-[#f4f4f4] peer-focus:px-1",
          "peer-[&:not(:placeholder-shown)]:-top-[7px] peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:text-[#00000099] peer-[&:not(:placeholder-shown)]:bg-[#f4f4f4] peer-[&:not(:placeholder-shown)]:px-1"
        )}
      >
        {label}
      </label>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
});
