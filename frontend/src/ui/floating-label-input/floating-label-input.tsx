import {
    HTMLInputTypeAttribute,
    forwardRef,
    InputHTMLAttributes,
    useState,
    ReactNode,
} from 'react';

import clsx from 'clsx';

import Eye from '../../assets/images/svgs/eye.svg';
import HideEye from '../../assets/images/svgs/hide-eye.svg';

interface FloatingLabelInputProps
    extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    name: string;
    type?: HTMLInputTypeAttribute;
    className?: string;
    error?: string;
    suffixIcon?: ReactNode;
    labelBackground?: string;
}

export const FloatingLabelInput = forwardRef<
    HTMLInputElement,
    FloatingLabelInputProps
>(
    (
        {
            label,
            name,
            type = 'text',
            className = '',
            error,
            suffixIcon,
            labelBackground = '#f4f4f4',
            ...rest
        },
        ref
    ) => {
        const [showPassword, setShowPassword] = useState(false);
        const isPassword = type === 'password';
        return (
            <div className="relative w-full">
                <input
                    id={name}
                    name={name}
                    type={isPassword && showPassword ? 'text' : type}
                    ref={ref}
                    placeholder=" " // <- MUST be here for :placeholder-shown to work
                    {...rest}
                    className={clsx(
                        'peer w-full border rounded-lg px-3 pt-4 pb-4 text-gray-700 bg-transparent placeholder-transparent focus:ring-1 focus:outline-none transition-all',
                        error
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-[#545BD13B] hover:border-[#3C4194] focus:border-[#3C4194] focus:ring-[#3C4194]',
                        className
                    )}
                />
                <label
                    htmlFor={name}
                    style={{ backgroundColor: labelBackground }}
                    className={clsx(
                        'absolute left-3 text-gray-400 text-sm transition-all',
                        'peer-placeholder-shown:top-[18px] peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-400',
                        'peer-focus:-top-[7px] peer-focus:text-xs peer-focus:text-[#00000099] peer-focus:px-1',
                        'peer-[&:not(:placeholder-shown)]:-top-[7px] peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:text-[#00000099] peer-[&:not(:placeholder-shown)]:px-1'
                    )}
                >
                    {label}
                </label>
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className={clsx(
                            'absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700 focus:outline-none',
                            error && '-top-4',
                            !error && 'top-0'
                        )}
                    >
                        {showPassword ? (
                            <img src={Eye} alt="eye" />
                        ) : (
                            <img src={HideEye} alt="eye" />
                        )}
                    </button>
                )}
                {suffixIcon && (
                    <span className="absolute inset-y-0 right-3 flex items-center focus:outline-none">
                        {suffixIcon}
                    </span>
                )}
                {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            </div>
        );
    }
);
