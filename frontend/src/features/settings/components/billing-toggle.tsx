import clsx from 'clsx';

import { PlanDuration } from '../../../shared';

interface BillingToggleProps {
    value: PlanDuration;
    onChange: (value: PlanDuration) => void;
}

export const BillingToggle = ({
    value,
    onChange,
}: Readonly<BillingToggleProps>) => {
    return (
        <div className="flex items-center bg-[#FCFCFD] p-1 rounded-full border border-[#E5E7EB] w-fit">
            {/* Monthly */}
            <button
                onClick={() => onChange(PlanDuration.MONTHLY)}
                className={clsx(
                    'px-4 py-1 rounded-full text-sm transition-all',
                    value === PlanDuration.MONTHLY
                        ? 'bg-[#E8E7FB] text-[#4C55E0]'
                        : 'text-[#555]'
                )}
            >
                Monthly
            </button>

            <button
                onClick={() => onChange(PlanDuration.ANNUAL)}
                className={clsx(
                    'px-4 py-1 rounded-full text-sm transition-all',
                    value === PlanDuration.ANNUAL
                        ? 'bg-[#E8E7FB] text-[#4C55E0]'
                        : 'text-[#555]'
                )}
            >
                Yearly
            </button>
        </div>
    );
};
