import React, { useState, useRef, useMemo } from 'react';

import { useClickOutside } from '../../shared';
import ChevronDownIcon from '../../assets/images/svgs/chevron-down.svg';
import TickIcon from '../../assets/images/svgs/tick.svg';

export interface SelectOption {
    value: string | number;
    label: string;
    imageUrl?: string;
    imageAlt?: string;
    socialAccountUserName?: string;
}

export interface SelectSocialAccountProps {
    options: SelectOption[];
    value: string | number;
    onChange: (value: string | number) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
    isLoading?: boolean;
}

export const SelectSocialAccount: React.FC<SelectSocialAccountProps> = ({
    options,
    value,
    onChange,
    placeholder = 'Select an option',
    className = '',
    disabled = false,
    isLoading = false,
}) => {
    const selectRef = useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = useState(false);

    useClickOutside(selectRef, () => setIsOpen(false));

    const selectedOption = useMemo(
        () => options.find((o) => o.value === value),
        [options, value]
    );

    const handleToggle = () => {
        if (!disabled) setIsOpen((prev) => !prev);
    };

    const handleOptionClick = (optionValue: string | number) => {
        onChange(optionValue);
        setIsOpen(false);
    };

    const handleOptionKeyDown = (
        e: React.KeyboardEvent<HTMLDivElement>,
        optionValue: string | number
    ) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOptionClick(optionValue);
        }
    };

    return (
        <div
            ref={selectRef}
            className={`relative w-full ${className} ${
                disabled ? 'opacity-50 cursor-not-allowed' : ''
            }`}
        >
            {/* Select Trigger */}
            <button
                type="button"
                disabled={disabled}
                onClick={handleToggle}
                className={`
          flex items-center justify-between w-full p-3 rounded-lg bg-white
          transition-all duration-200 ease-in-out
          ${isOpen ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-300 hover:border-gray-400'}
          ${disabled ? 'bg-gray-50' : 'cursor-pointer'}
        `}
            >
                <div className="flex items-center gap-3 min-w-0 flex-1 text-left">
                    {selectedOption ? (
                        <>
                            {selectedOption.imageUrl && (
                                <img
                                    src={selectedOption.imageUrl}
                                    alt={
                                        selectedOption.imageAlt ||
                                        selectedOption.label
                                    }
                                    className="w-6 h-6 rounded flex-shrink-0"
                                />
                            )}
                            <span className="text-gray-900 font-medium text-sm truncate">
                                {selectedOption.label}
                            </span>
                        </>
                    ) : (
                        <span className="text-gray-500 text-sm">
                            {placeholder}
                        </span>
                    )}
                </div>

                {isLoading && (
                    <span
                        role="status"
                        className="absolute right-8 flex items-center justify-center w-5 h-5"
                    >
                        <svg
                            aria-hidden="true"
                            className="inline w-4 h-4 text-gray-200 animate-spin dark:text-gray-600 fill-gray-600 dark:fill-gray-300"
                            viewBox="0 0 100 101"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                                fill="currentColor"
                            />
                            <path
                                d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                                fill="currentFill"
                            />
                        </svg>
                        <span className="sr-only">Loading...</span>
                    </span>
                )}

                {/* Dropdown Arrow */}
                <img
                    src={ChevronDownIcon}
                    alt="Chevron Down Icon"
                    className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div
                    role="listbox"
                    className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto z-50"
                >
                    {options.map((option) => (
                        <div
                            key={option.value}
                            role="option"
                            tabIndex={0}
                            aria-selected={option.value === value}
                            className={`
                flex items-center justify-between p-3 transition-colors duration-150
                ${
                    option.value === value
                        ? 'bg-[#F9FAFB]'
                        : 'hover:bg-[#F9FAFB]'
                }
                border-b border-gray-100 last:border-b-0 cursor-pointer
              `}
                            onClick={() => handleOptionClick(option.value)}
                            onKeyDown={(e) =>
                                handleOptionKeyDown(e, option.value)
                            }
                        >
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                {option.imageUrl && (
                                    <img
                                        src={option.imageUrl}
                                        alt={option.imageAlt || option.label}
                                        className="w-6 h-6 rounded flex-shrink-0"
                                    />
                                )}
                                <div>
                                    <p
                                        className={`text-sm font-medium truncate text-gray-900"
                                        }`}
                                    >
                                        {option.label}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {option.socialAccountUserName}
                                    </p>
                                </div>
                            </div>

                            {option.value === value && (
                                <img src={TickIcon} alt="Tick Icon" />
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
