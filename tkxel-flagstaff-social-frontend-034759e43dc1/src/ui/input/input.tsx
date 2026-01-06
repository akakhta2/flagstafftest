import { FieldError, UseFormRegister } from 'react-hook-form';

interface InputProps {
    label: string;
    name: string;
    placeholder?: string;
    type?: string;
    register: UseFormRegister<any>;
    error?: FieldError;
}

export const Input = ({
    label,
    name,
    placeholder,
    type = 'text',
    register,
    error,
}: Readonly<InputProps>) => {
    return (
        <div className="space-y-2">
            <label className="text-sm font-medium">{label}</label>

            <input
                type={type}
                placeholder={placeholder}
                {...register(name)}
                className={`
                    w-full border rounded-lg p-3 bg-white pr-10
                    border-[#D0D5DD]
                    hover:border-[#3C4194]
                    focus:border-[#3C4194]
                    focus-visible:outline-none
                    ${error ? 'border-red-500' : ''}
                `}
            />

            {error?.message && (
                <p className="text-red-500 text-xs mt-1">{error.message}</p>
            )}
        </div>
    );
};
