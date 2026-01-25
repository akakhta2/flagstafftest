import { useCallback, useEffect, useState } from 'react';

import { CustomButton, Loader } from '../../../../ui';
import { PlanData, ProfileType, StepsData } from '../signup.types';
import { PurchasePlanHeader } from './purchase-plan-header';
import { CustomSolutionBuiltCard, PlanCard } from '.';
import {
    PlanDetail,
    PlanDuration,
    PlanDurationLower,
    PlanName,
    SelectSubscriptionPlanPayload,
    useGetSubscriptions,
} from '../../../../shared';
import { useSelectSubscriptionPlan } from '../api/use-select-subscription-plan';
import toastHelper from '../../../../lib/tostify.helper';

interface SelectPlanProps {
    defaultValues: PlanData;
    onContinue: (data: PlanData) => void;
    onBack?: () => void;
    stepsData: StepsData;
}

export const SelectPlan = ({
    defaultValues,
    onContinue,
    stepsData,
    onBack: handlerBack,
}: Readonly<SelectPlanProps>) => {
    const { data: plans = [], isLoading, error } = useGetSubscriptions();
    const { mutate, isPending } = useSelectSubscriptionPlan();
    const [planDuration, setPlanDuration] = useState<PlanDuration>(
        defaultValues.selectedDuration
    );

    const handleSelectedPlan = useCallback(
        (plan: PlanDetail) => {
            const payload: SelectSubscriptionPlanPayload = {
                plan_id: plan.plan_id,
                plan_type:
                    planDuration.toLowerCase() as unknown as PlanDurationLower,
            };
            mutate(payload, {
                onSuccess: () => {
                    onContinue({
                        selectedDuration: planDuration,
                        plan,
                    });
                },
                onError: (err) => {
                    const detail =
                        err.response?.data?.detail ??
                        'Subscription plan selection failed';
                    toastHelper.error(detail);
                },
            });
        },
        [planDuration, mutate, onContinue]
    );

    const getShouldSuggest = useCallback(
        (name: PlanName) => {
            if (
                name === PlanName.Starter &&
                stepsData.stepTwoData.profileType === ProfileType.INDIVIDUAL
            )
                return true;
            if (
                name === PlanName.Growth &&
                stepsData.stepTwoData.profileType === ProfileType.BRAND
            )
                return true;
            if (
                name === PlanName.Pro &&
                stepsData.stepTwoData.profileType === ProfileType.ENTERPRISE
            )
                return true;
            return false;
        },
        [stepsData.stepTwoData.profileType]
    );

    useEffect(() => {
        if (error) {
            toastHelper.error(
                error.response?.data?.detail ??
                    'Failed to load subscriptions tiers'
            );
        }
    }, [error]);

    return (
        <div className="flex flex-col min-h-[calc(100vh-48px)] md:min-w-full px-3 lg:px-28 py-6 gap-3 relative z-10">
            <PurchasePlanHeader
                title="Simple & Fair pricing that you can trust"
                subtitle="Choose the plan that fits your needs."
                onBack={handlerBack}
                rightSideContent={
                    <div className="flex items-center justify-center rounded-xl bg-white px-1 py-2">
                        <CustomButton
                            variant={
                                planDuration === PlanDuration.MONTHLY
                                    ? 'primary'
                                    : 'outlineNoBorder'
                            }
                            onClick={() =>
                                setPlanDuration(PlanDuration.MONTHLY)
                            }
                        >
                            Monthly
                        </CustomButton>
                        <CustomButton
                            variant={
                                planDuration === PlanDuration.ANNUAL
                                    ? 'primary'
                                    : 'outlineNoBorder'
                            }
                            onClick={() => setPlanDuration(PlanDuration.ANNUAL)}
                        >
                            Yearly{' '}
                            <span className="bg-[#D9DEFF] text-[10px] text-[#3C4194] py-[2px] px-[6px] rounded-full ml-[6px]">
                                Save 12%{' '}
                            </span>
                        </CustomButton>
                    </div>
                }
            />
            {!isLoading && !error && (
                <>
                    <div
                        className="
                        grid gap-6 
                        grid-cols-1 
                        sm:grid-cols-1 
                        md:grid-cols-2 
                        lg:grid-cols-2
                        xl:grid-cols-4
                        items-stretch"
                    >
                        {plans.length > 0 &&
                            plans.map((plan) => (
                                <PlanCard
                                    shouldLoading={isPending}
                                    key={plan.name}
                                    plan={plan}
                                    planDuration={planDuration}
                                    onSelectPlan={handleSelectedPlan}
                                    shouldSuggest={getShouldSuggest(plan.name)}
                                />
                            ))}
                    </div>
                    <CustomSolutionBuiltCard />
                </>
            )}
            {isLoading && <Loader />}
        </div>
    );
};
