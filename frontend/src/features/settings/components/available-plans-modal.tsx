import { useCallback, useEffect, useState } from 'react';

import {
    PlanDetail,
    PlanDuration,
    PlanDurationLower,
    PlanName,
    useGetSubscriptions,
} from '../../../shared';
import { Loader } from '../../../ui';
import toastHelper from '../../../lib/tostify.helper';
import { BillingToggle, MemoizedSubscriptionPlan } from '.';
import {
    PreviewUpgradeSubscriptionPayload,
    SubscriptionsAndPaymentResponse,
} from '../settings.types';
import { usePreviewUpgradeSubscription } from '../api';
import { useSubscriptionAndPaymentsContext } from '../providers';

interface AvailablePlansModalProps {
    currentPlan: SubscriptionsAndPaymentResponse['current_plan'];
}

const AvailablePlansModal = ({
    currentPlan,
}: Readonly<AvailablePlansModalProps>) => {
    const [planDuration, setPlanDuration] = useState<PlanDuration>(
        PlanDuration.MONTHLY
    );

    const { setPreviewUpgradeSubscriptionSummary, setShowAvailablePlansModal } =
        useSubscriptionAndPaymentsContext();

    const { mutate, isPending } = usePreviewUpgradeSubscription();
    const { data = [], isLoading, isFetching, error } = useGetSubscriptions();

    const handleSelectedPlan = useCallback(
        (plan: PlanDetail) => {
            const payload: PreviewUpgradeSubscriptionPayload = {
                new_plan_id: plan.plan_id,
                new_plan_type:
                    planDuration.toLowerCase() as unknown as PlanDurationLower,
            };
            mutate(payload, {
                onSuccess: (response) => {
                    setPreviewUpgradeSubscriptionSummary(response);
                    setShowAvailablePlansModal(false);
                },
                onError: (err) => {
                    const detail =
                        err.response?.data?.detail ??
                        'Subscription plan selection failed';
                    toastHelper.error(detail);
                },
            });
        },
        [
            planDuration,
            mutate,
            setPreviewUpgradeSubscriptionSummary,
            setShowAvailablePlansModal,
        ]
    );

    useEffect(() => {
        if (error) {
            toastHelper.error(
                error.response?.data?.detail ??
                    'Failed to load subscriptions tiers'
            );
        }
    }, [error]);

    if (isLoading || isFetching) {
        return (
            <div className="flex items-center justify-center">
                <Loader message="Loading subscriptions tiers" />
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-end rounded-xl bg-white px-1 py-2">
                <BillingToggle
                    value={planDuration}
                    onChange={setPlanDuration}
                />
            </div>
            {!isLoading &&
                !isFetching &&
                !error &&
                Array.isArray(data) &&
                data.length > 0 && (
                    <div
                        className="
                                    grid gap-3 
                                    grid-cols-1 
                                    sm:grid-cols-1 
                                    md:grid-cols-2 
                                    lg:grid-cols-2
                                    xl:grid-cols-4
                                    items-stretch"
                    >
                        {data.map(
                            (plan) =>
                                plan.name !== PlanName.Trial && (
                                    <MemoizedSubscriptionPlan
                                        currentSelectedPlan={currentPlan}
                                        key={plan.name}
                                        plan={plan}
                                        selectedDuration={planDuration}
                                        onSelectPlan={(plan) =>
                                            handleSelectedPlan(plan)
                                        }
                                        shouldShowLoader={isPending}
                                    />
                                )
                        )}
                        <MemoizedSubscriptionPlan
                            plan={{
                                features: [],
                                planDescription:
                                    'Enterprise and Large Agencies',
                                name: PlanName.Enterprise,
                                plan_id: 'enterprise',
                                featuresDescription:
                                    'Contracted caps: SSO/SLA.CSM are optional.',
                                pricePerMonth: '',
                                pricePerYear: '',
                            }}
                            isEnterprisePlan={true}
                            selectedDuration={planDuration}
                            shouldShowLoader={isPending}
                        />
                    </div>
                )}
        </div>
    );
};

export default AvailablePlansModal;
