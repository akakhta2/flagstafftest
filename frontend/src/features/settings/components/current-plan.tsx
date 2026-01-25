import { memo, useMemo } from 'react';

import { CustomButton } from '../../../ui';
import { MemoizedFeaturesCard } from './features-card';
import { SubscriptionsAndPaymentResponse } from '../settings.types';
import { formatUTCDateInDDMMMYYYY } from '../../../lib';

interface CurrentPlanProps {
    planDetail: SubscriptionsAndPaymentResponse['current_plan'];
    handleChangePlanClick: () => void;
}

const CurrentPlan = ({
    planDetail,
    handleChangePlanClick,
}: Readonly<CurrentPlanProps>) => {
    const expiryDate = useMemo(() => {
        return formatUTCDateInDDMMMYYYY(planDetail?.expiry_date);
    }, [planDetail?.expiry_date]);

    return (
        <div className="mt-6">
            <h6 className="font-medium text-base text-[#000000DE] tracking-[0.15px] mb-2">
                Current Plan
            </h6>
            <div className="border border-[#9AA4B21A] rounded-xl p-4 bg-white">
                <h5 className="font-medium text-2xl text-[#000000DE]">
                    {planDetail?.name ?? 'No Plan Name'} $
                    {planDetail?.price ?? '0.00'}
                </h5>
                <hr className="my-1"></hr>
                <div className="border border-[#9AA4B21A] rounded-xl p-3 bg-[#EEEFFA] my-3">
                    <MemoizedFeaturesCard
                        features={planDetail?.features ?? []}
                    />
                </div>
                <div className="flex gap-6 justify-between items-center">
                    <p className="text-[#17171799] text-sm leading-[143%] tracking-[0.17px]">
                        This plan will remain active until{' '}
                        {(planDetail?.name ?? 'Trial') === 'Trial'
                            ? 'the trial ends'
                            : expiryDate}
                        , and will then be downgraded and require purchase to
                        use it fully.
                    </p>
                    <div className="flex-shrink-0">
                        <CustomButton
                            onClick={handleChangePlanClick}
                            variant="outline"
                        >
                            Change Plan
                        </CustomButton>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const MemoizedCurrentPlan = memo(CurrentPlan);
