import { Controller, Control } from "react-hook-form";

import { RadioCard } from ".";

type Option = {
    label: string;
    description: string;
    value: string | number;
};

interface RadioCardGroupProps {
    name: string;
    control: Control<any>;
    options: Option[];
    error?: string;
}

export const RadioCardGroup = ({
    name,
    control,
    options,
    error,
}: Readonly<RadioCardGroupProps>) => {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field }) => (
                <div className="space-y-3">
                    {options.map((option) => (
                        <RadioCard
                            id={`${name}-${option.value}`}
                            key={option.value}
                            label={option.label}
                            description={option.description}
                            value={option.value}
                            checked={field.value === option.value}
                            onChange={() => field.onChange(option.value)}
                        />
                    ))}
                    {error && <p className="text-red-500 text-xs">{error}</p>}
                </div>
            )}
        />
    );
};
