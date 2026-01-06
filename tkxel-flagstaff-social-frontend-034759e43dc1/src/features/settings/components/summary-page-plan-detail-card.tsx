import { useMemo, useState } from 'react';

import { MemoizedFeaturesCard } from '.';
import { formatUTCDateInDDMMMYYYY } from '../../../lib';
import { CustomButton } from '../../../ui';
import { useSubscriptionAndPaymentsContext } from '../providers';

import Chevron from '../../../assets/images/svgs/chevron.svg';
import Pencil from '../../../assets/images/svgs/pencil.svg';

interface SummaryPagePlanDetailCardProps {
    planDetail: any;
    label: string;
    isSelectedPlan?: boolean;
}

export const SummaryPagePlanDetailCard = ({
    planDetail,
    label,
    isSelectedPlan,
}: Readonly<SummaryPagePlanDetailCardProps>) => {
    const [showFeatures, setShowFeatures] = useState(false);

    const { setShowAvailablePlansModal } = useSubscriptionAndPaymentsContext();

    const expiryDate = useMemo(() => {
        return formatUTCDateInDDMMMYYYY(planDetail?.expiry_date);
    }, [planDetail?.expiry_date]);

    return (
        <div className="mb-3">
            <h6 className="font-medium text-base text-[#000000DE] tracking-[0.15px] mb-2">
                {label}
            </h6>
            <div className="border border-[#9AA4B21A] rounded-xl p-4 bg-white">
                <h5 className="font-medium text-2xl text-[#000000DE]">
                    {planDetail?.name ?? 'No Plan Name'}{' '}
                    {planDetail?.price ?? '0.00'}
                </h5>
                <hr className="mb-2"></hr>
                <div className="flex gap-6 items-center">
                    <div className="flex-1">
                        {isSelectedPlan && (
                            <p className="text-[#17171799] text-sm leading-[143%] tracking-[0.17px]">
                                The current plan will remain active till{' '}
                                {(planDetail?.name ?? 'Trial') === 'Trial'
                                    ? 'the trial ends'
                                    : expiryDate}
                                , and the new billing cycle will start
                                afterwards.
                            </p>
                        )}
                    </div>
                    <div className="flex-shrink-0">
                        <CustomButton
                            onClick={() => setShowFeatures(!showFeatures)}
                            variant="outline"
                            suffixIcon={
                                <img
                                    src={Chevron}
                                    alt="arrow"
                                    className={showFeatures ? 'rotate-180' : ''}
                                />
                            }
                        >
                            {showFeatures ? 'Hide Features' : 'Show Features'}
                        </CustomButton>
                    </div>
                </div>
                {showFeatures && (
                    <div className="border border-[#9AA4B21A] rounded-xl p-3 bg-[#EEEFFA] my-3">
                        <div className="flex justify-between items-center gap-3 mb-2">
                            <h5 className="font-medium text-lg text-[#00000099]">
                                {planDetail?.name ?? 'No Plan Name'}
                            </h5>
                            {isSelectedPlan && (
                                <div>
                                    <CustomButton
                                        variant="outlineNoBorder"
                                        suffixIcon={
                                            <img src={Pencil} alt="pencil" />
                                        }
                                        onClick={() =>
                                            setShowAvailablePlansModal(true)
                                        }
                                    >
                                        Change Plan
                                    </CustomButton>
                                </div>
                            )}
                        </div>

                        <h4 className="font-medium text-[22px] text-[#000000DE] mb-2">
                            {planDetail?.price ?? '0.00'}
                        </h4>
                        <MemoizedFeaturesCard
                            features={planDetail?.features ?? []}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};
