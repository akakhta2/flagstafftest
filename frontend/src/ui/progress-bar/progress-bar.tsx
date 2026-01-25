import clsx from 'clsx';

interface ProgressBarProps {
    label?: string;
    current: number;
    total: number;
    className?: string;
    barColor?: string;
    showSummary?: boolean;
}

export const ProgressBar = ({
    label = 'Current Usage',
    current,
    total,
    className,
    showSummary = true,
    barColor = 'bg-[#4CAF50]',
}: Readonly<ProgressBarProps>) => {
    const percentage = Math.min((current / total) * 100, 100);

    return (
        <div className={clsx('w-full', className)}>
            <div className="flex items-baseline justify-between flex-wrap gap-3">
                <span className="text-xs leading-[150%] tracking-[0.15px] text-[#000000DE]">
                    {label}
                </span>
                {showSummary && (
                    <span className="text-base font-medium text-[#000000DE]">
                        {current}{' '}
                        <span className="text-[13px] font-normal text-[#00000099]">
                            out of
                        </span>{' '}
                        {total}
                    </span>
                )}
            </div>

            <div className="w-full h-2 bg-[#CDD5DF] rounded-full overflow-hidden">
                <div
                    className={clsx(
                        barColor,
                        'h-2 rounded-full transition-all duration-300'
                    )}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
};
