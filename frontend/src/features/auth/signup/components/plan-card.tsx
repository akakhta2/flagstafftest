import { useMemo } from 'react';

import clsx from 'clsx';

import { CustomButton } from '../../../../ui';
import { getPlanDurationText } from '../signup.constants';
import { PlanDetail, PlanDuration } from '../../../../shared';

import Tick from '../../../../assets/images/svgs/tick.svg';

interface PlanCardProps {
    plan: PlanDetail;
    planDuration: PlanDuration;
    shouldSuggest: boolean;
    shouldLoading: boolean;
    onSelectPlan: (plan: PlanDetail) => void;
}

export const PlanCard = ({
    plan,
    planDuration,
    shouldSuggest,
    shouldLoading,
    onSelectPlan,
}: Readonly<PlanCardProps>) => {
    const cardClasses = useMemo(
        () =>
            clsx(
                'rounded-tl-xl rounded-tr-xl px-4 pt-4 pb-2',
                plan.name === 'Trial' &&
                    'bg-[linear-gradient(to_right_top,rgba(255,255,255,0),#E8E9FF)]',
                plan.name === 'Starter' &&
                    'bg-[linear-gradient(to_right_top,rgba(255,255,255,0),#FFF2D9)]',
                plan.name === 'Growth' &&
                    'bg-[linear-gradient(to_right_top,rgba(255,255,255,0),#B9EAFE)]',
                plan.name === 'Pro' &&
                    'bg-[linear-gradient(to_right_top,rgba(255,255,255,0),#A8B3FF)]'
            ),
        [plan.name]
    );

    return (
        <div className="text-left h-full flex flex-col p-2 rounded-2xl bg-white">
            <div className={cardClasses}>
                <div className="flex justify-between flex-wrap">
                    <div>
                        <h1 className="font-medium text-[26px] leading-[124%] tracking-[0.25px] text-[#000000DE]">
                            {plan.name}
                        </h1>
                    </div>
                    {shouldSuggest && (
                        <div>
                            <span className="bg-[linear-gradient(to_right,#FFC836,#FFD55F)] rounded-full p-[6px] text-black text-[10px] leading-[100%] tracking-[0.16px]">
                                Suggested for you
                            </span>
                        </div>
                    )}
                    {plan.name === 'Pro' && (
                        <div>
                            <span className="bg-[linear-gradient(to_right,#6C75FF,#3C4194)] rounded-full p-[6px] text-white text-[10px] leading-[100%] tracking-[0.16px]">
                                Enterprise Solution
                            </span>
                        </div>
                    )}
                </div>

                <p className="text-[#00000099] text-sm leading-[143%] tracking-[0.17px] mb-5">
                    {plan.planDescription}
                </p>
                <h2 className="text-sm text-[#00000099]">
                    $ {''}
                    <span className="text-black text-base font-medium leading-[124%] tracking-[0.25px]">
                        {planDuration === 'MONTHLY'
                            ? plan.pricePerMonth
                            : plan.pricePerYear}
                    </span>{' '}
                    /{getPlanDurationText(plan.name, planDuration)}
                </h2>
            </div>
            <div className="py-3 px-4 flex flex-col h-full">
                <CustomButton
                    disabled={shouldLoading}
                    isSubmitting={shouldLoading}
                    variant="primary"
                    className="w-full"
                    onClick={() => onSelectPlan(plan)}
                >
                    Get Started
                </CustomButton>
                <h6 className="text-sm my-2 text-[#00000099] leading-[143%] tracking-[0.17px]">
                    {plan.featuresDescription}
                </h6>
                <div className="my-[14px] mt-auto">
                    {plan.features.length > 0 &&
                        plan.features.map((feature) => (
                            <div
                                key={feature}
                                className="flex items-center gap-2 mb-2"
                            >
                                <img src={Tick} alt="tick" />
                                <span className="text-sm text-[#00000099] leading-[143%] tracking-[0.17px]">
                                    {feature}
                                </span>
                            </div>
                        ))}
                </div>
            </div>
        </div>
    );
};
