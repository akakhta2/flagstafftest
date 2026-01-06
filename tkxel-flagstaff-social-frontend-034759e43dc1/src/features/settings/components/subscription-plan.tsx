import { memo, useMemo } from 'react';

import clsx from 'clsx';

import { PlanDetail, PlanDuration } from '../../../shared';
import { getPlanDurationText } from '../../auth/signup/signup.constants';
import { CustomButton } from '../../../ui';
import { SubscriptionsAndPaymentResponse } from '../settings.types';

interface PlanCardProps {
    selectedDuration: PlanDuration;
    onSelectPlan?: (plan: PlanDetail) => void;
    shouldShowLoader: boolean;
    plan: PlanDetail;
    currentSelectedPlan?: SubscriptionsAndPaymentResponse['current_plan'];
    isEnterprisePlan?: boolean;
}

const SubscriptionPlan = ({
    plan,
    selectedDuration,
    onSelectPlan,
    shouldShowLoader,
    currentSelectedPlan,
    isEnterprisePlan,
}: Readonly<PlanCardProps>) => {
    const isCurrentPlan =
        currentSelectedPlan?.plan_id === plan.plan_id &&
        currentSelectedPlan?.plan_type ===
            selectedDuration?.toLocaleLowerCase();

    const cardClasses = useMemo(
        () =>
            clsx(
                'rounded-tl-xl rounded-tr-xl px-4 pt-4 pb-2',
                plan.name === 'Pro' && 'bg-[#545BD1]'
            ),
        [plan]
    );

    return (
        <div className="text-left h-full flex flex-col px-2 py-1 rounded-2xl bg-white border border-[#9AA4B21A]">
            <div className={cardClasses}>
                <p
                    className={`text-sm leading-[143%] tracking-[0.17px] ${plan.name === 'Pro' ? 'text-[#CDD5DF]' : 'text-[#000000DE]'}`}
                >
                    {plan.planDescription}
                </p>
                <div className="flex justify-between flex-wrap my-2">
                    <div>
                        <h1
                            className={`font-medium text-[26px] leading-[124%] tracking-[0.25px] ${plan.name === 'Pro' ? 'text-white' : 'text-[#000000DE]'}`}
                        >
                            {plan.name}
                        </h1>
                    </div>
                    {isCurrentPlan && (
                        <div>
                            <span className="bg-[#3C4194] rounded-full p-[6px] text-white text-[10px] leading-[100%] tracking-[0.16px]">
                                Current
                            </span>
                        </div>
                    )}
                </div>

                {!isEnterprisePlan && (
                    <h2
                        className={`text-sm ${plan.name === 'Pro' ? 'text-white' : 'text-[#000000DE]'}`}
                    >
                        <span
                            className={`text-base font-medium leading-[124%] tracking-[0.25px] ${plan.name === 'Pro' ? 'text-white' : 'text-[#545BD1]'}`}
                        >
                            $
                            {selectedDuration === 'MONTHLY'
                                ? plan.pricePerMonth
                                : plan.pricePerYear}
                        </span>{' '}
                        /{getPlanDurationText(plan.name, selectedDuration)}
                    </h2>
                )}
            </div>
            {isEnterprisePlan ? (
                <div className="flex flex-col h-full">
                    <div className="bg-[#F8FAFC] rounded-xl p-3 mb-3 flex flex-col h-full">
                        <h6 className="text-sm my-2 text-[#00000099] leading-[143%] tracking-[0.17px]">
                            {plan.featuresDescription}
                        </h6>
                        <CustomButton
                            variant={
                                plan.name === 'Pro' ? 'primary' : 'outline'
                            }
                            className="w-full mt-auto"
                            onClick={() => {}}
                        >
                            Send Email
                        </CustomButton>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col h-full">
                    <div
                        className={`${plan.name === 'Pro' ? 'bg-[#CACCF1] rounded-bl-xl rounded-br-xl' : 'bg-[#F8FAFC] rounded-xl'} p-3  mb-3 min-h-[122.03px] flex flex-col`}
                    >
                        <h6 className="text-sm my-2 text-[#00000099] leading-[143%] tracking-[0.17px]">
                            {plan.featuresDescription}
                        </h6>
                        <CustomButton
                            disabled={shouldShowLoader}
                            isSubmitting={shouldShowLoader}
                            variant={
                                plan.name === 'Pro' ? 'primary' : 'outline'
                            }
                            className="w-full mt-auto"
                            onClick={() => onSelectPlan(plan)}
                        >
                            Get Started
                        </CustomButton>
                    </div>
                    <div className="my-[14px] mt-auto">
                        {!isEnterprisePlan &&
                            plan.features.length > 0 &&
                            plan.features.map((feature) => (
                                <div
                                    key={feature}
                                    className="flex items-center gap-2 mb-2"
                                >
                                    <span className="text-sm text-[#00000099] leading-[143%] tracking-[0.17px]">
                                        {feature}
                                    </span>
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export const MemoizedSubscriptionPlan = memo(SubscriptionPlan);
