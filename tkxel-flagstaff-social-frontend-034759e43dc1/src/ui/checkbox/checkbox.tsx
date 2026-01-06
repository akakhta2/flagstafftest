import React from "react";
import clsx from "clsx";

interface CheckboxProps {
    name: string;
    description?: string;
    register: any;
    defaultChecked?: boolean;
    disabled?: boolean;
    error?: string;
    className?: string;
    children?: React.ReactNode;
};

export const Checkbox = ({
    name,
    description,
    register,
    defaultChecked = false,
    disabled = false,
    error,
    className,
    children
}: Readonly<CheckboxProps>) => {
    return (
        <div className={clsx("flex items-center gap-3", className)}>
            <label className="relative flex items-center">
                <input
                    id={name}
                    type="checkbox"
                    defaultChecked={defaultChecked}
                    disabled={disabled}
                    {...register}
                    className={clsx(
                        "peer h-5 w-5 rounded border border-gray-300 cursor-pointer appearance-none",
                        "checked:bg-[#3C4194] checked:border-[#3C4194]",
                        disabled && "opacity-50 cursor-not-allowed"
                    )}
                />
                {/* Custom tick icon */}
                <svg
                    className={clsx(
                        "absolute left-0.5 top-0.5 w-4 h-4 text-white pointer-events-none opacity-0 transition-opacity",
                        "peer-checked:opacity-100"
                    )}
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
            </label>

            <div>
                {children && (
                    <label
                        htmlFor={name}>
                        {children}
                    </label>
                )}
                {description && (
                    <p className="text-sm text-[#71717A]">{description}</p>
                )}
                {error && (
                    <p className="mt-1 text-sm text-red-600 font-medium">{error}</p>
                )}
            </div>
        </div>
    );
};
