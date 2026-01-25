import { ReactNode } from 'react';

import clsx from 'clsx';

const baseStyles =
    'text-[13px] leading-[143%] tracking-[0.17px] px-2 py-[2px] rounded-full inline-flex items-center gap-1';

const variantStyles: Record<Varients, string> = {
    secondary: 'border border-[#CDD5DF] text-[#344054]',
    success: 'border border-[#ABEFC6] text-[#067647] bg-[#ECFDF3]',
    primary: 'border border-[#B2DDFF] text-[#175CD3] bg-[#EFF8FF]',
    warning: 'border border-[#FEDF89] text-[#B54708] bg-[#FFFAEB]',
    in_draft: 'border border-[#D9D6FE] text-[#5925DC] bg-[#F4F3FF]',
    danger: 'border border-[#FCCEEE] text-[#C11574] bg-[#FDF2FA]',
    default: 'text-[#697586] bg-[#EEF2F6]',
    white_bg_with_blue_text: 'text-[#545BD1] bg-white',
};

export type Varients =
    | 'secondary'
    | 'success'
    | 'primary'
    | 'warning'
    | 'in_draft'
    | 'danger'
    | 'default'
    | 'white_bg_with_blue_text';

interface ChipsProps {
    value: string;
    variant: Varients;
    className?: string;
    suffix?: ReactNode;
}

export const Chips = ({
    value,
    variant,
    className,
    suffix,
}: Readonly<ChipsProps>) => {
    return (
        <span className={clsx(baseStyles, variantStyles[variant], className)}>
            <span>{value}</span>
            {suffix}
        </span>
    );
};
