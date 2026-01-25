import { forwardRef, InputHTMLAttributes } from 'react';

import clsx from 'clsx';

interface RadioProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    description?: string;
    error?: string;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
    ({ label, description, className = '', error, ...rest }, ref) => {
        return (
            <label className="flex items-center space-x-3 cursor-pointer">
                <div className="relative mt-1 flex items-center justify-center">
                    <input
                        type="radio"
                        ref={ref}
                        {...rest}
                        className={clsx(
                            'peer appearance-none w-5 h-5 border-2 border-[#3D40C6] rounded-full',
                            className
                        )}
                    />
                    {/* Inner dot */}
                    <div
                        className={clsx(
                            'pointer-events-none absolute',
                            'w-3 h-3 rounded-full bg-[#3D40C6]',
                            'opacity-0 peer-checked:opacity-100 transition'
                        )}
                    />
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">
                        {label}
                    </span>
                    {description && (
                        <span className="text-xs text-gray-500">
                            {description}
                        </span>
                    )}
                    {error && (
                        <p className="text-red-500 text-xs mt-1">{error}</p>
                    )}
                </div>
            </label>
        );
    }
);
