import { memo } from 'react';

import { SubscriptionPlanUpdatePayment, SubscriptionSummary } from '.';
import { PreviewUpgradeSubscriptionResponse } from '../settings.types';
import { useSubscriptionAndPaymentsContext } from '../providers';

import BackButtonIcon from '../../../assets/images/svgs/back-button-with-white-bg.svg';

interface PurchaseSubscriptionProps {
    record: PreviewUpgradeSubscriptionResponse;
    onChangePlanClick?: () => void;
}

const PurchaseSubscription = ({
    record: data,
}: Readonly<PurchaseSubscriptionProps>) => {
    const { setPreviewUpgradeSubscriptionSummary } =
        useSubscriptionAndPaymentsContext();
    return (
        <div className="p-2 bg-[#f9f9f9] rounded-xl">
            <h5 className="font-medium text-[22px] text-[#000000DE]">
                <button
                    onClick={() => setPreviewUpgradeSubscriptionSummary(null)}
                >
                    <img
                        src={BackButtonIcon}
                        alt="back"
                        className="inline-block"
                    />
                </button>
                {''}
                Summary
            </h5>
            <div className="p-4 flex flex-col lg:flex-row gap-6 min-h-[calc(100vh-90px)] relative z-10">
                <div className="w-full lg:w-8/12">
                    <SubscriptionSummary record={data} />
                </div>
                <div className="w-full lg:w-4/12">
                    <SubscriptionPlanUpdatePayment
                        planId={data?.selected_plan?.plan_id}
                        planType={data?.selected_plan?.plan_type}
                    />
                </div>
            </div>
        </div>
    );
};

export const MemoizedPurchaseSubscription = memo(PurchaseSubscription);
