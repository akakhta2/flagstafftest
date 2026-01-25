import { FieldError, UseFormRegister } from 'react-hook-form';

interface TextareaProps {
    label: string;
    name: string;
    placeholder?: string;
    rows?: number;
    maxLength?: number;
    register: UseFormRegister<any>;
    error?: FieldError;
}

export const Textarea = ({
    label,
    name,
    placeholder,
    rows = 3,
    maxLength,
    register,
    error,
}: Readonly<TextareaProps>) => {
    return (
        <div className="space-y-2">
            <label className="text-sm font-medium">{label}</label>

            <textarea
                rows={rows}
                maxLength={maxLength}
                placeholder={placeholder}
                {...register(name)}
                className={`
                    resize-none w-full p-3 rounded-lg outline-none
                    border border-[#D0D5DD]
                    hover:border-[#3C4194]
                    focus:border-[#3C4194]
                    ${error ? 'border-red-500' : ''}
                `}
            />

            {error?.message && (
                <p className="text-red-500 text-xs mt-1">{error.message}</p>
            )}
        </div>
    );
};
