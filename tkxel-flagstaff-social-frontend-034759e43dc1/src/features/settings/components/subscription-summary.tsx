import { PreviewUpgradeSubscriptionResponse } from '../settings.types';
import { SummaryPagePlanDetailCard } from './summary-page-plan-detail-card';
interface SubscriptionSummaryProps {
    record: PreviewUpgradeSubscriptionResponse;
}

const getPlanDurationText = (data: PreviewUpgradeSubscriptionResponse) => {
    if (data && data?.selected_plan?.plan_type) {
        return data?.selected_plan?.plan_type.toLocaleLowerCase() === 'monthly'
            ? 'per month'
            : 'per year';
    } else {
        return '';
    }
};

export const SubscriptionSummary = ({
    record,
}: Readonly<SubscriptionSummaryProps>) => {
    return (
        <>
            <SummaryPagePlanDetailCard
                isSelectedPlan={false}
                label="Current Plan"
                planDetail={record?.current_plan}
            />
            <SummaryPagePlanDetailCard
                isSelectedPlan={true}
                label={record?.is_upgrading_plan ? 'Upgading to' : 'New Plan'}
                planDetail={record?.selected_plan}
            />
            <div className="space-y-2 mt-6">
                <div>
                    <div className="flex justify-between gap-3 items-center">
                        <h6 className="font-medium text-base text-[#00000099]">
                            Previously paid
                        </h6>
                        <h6 className="text-[#000000DE] font-medium text-base">
                            {record?.amount?.previously_paid ?? '$0.00'}
                        </h6>
                    </div>
                    <p className="text-[#00000099] text-sm">
                        Already paid for the current plan
                    </p>
                </div>
                <div>
                    <div className="flex justify-between gap-3 items-center">
                        <h6 className="font-medium text-base text-[#00000099]">
                            New Plan price
                        </h6>
                        <h6 className="text-[#000000DE] font-medium text-base">
                            {record?.amount?.new_plan_price ?? '$0.00'}
                        </h6>
                    </div>
                    <p className="text-[#00000099] text-sm">
                        Monthly cost of{' '}
                        {record?.is_upgrading_plan ? 'upgraded' : 'new'} plan
                    </p>
                </div>
                <div>
                    <div className="flex justify-between gap-3 items-center">
                        <h6 className="font-medium text-base text-[#00000099]">
                            Credit applied
                        </h6>
                        <h6 className="text-[#000000DE] font-medium text-base">
                            {record?.amount?.credit_applied ?? '$0.00'}
                        </h6>
                    </div>
                    <p className="text-[#00000099] text-sm">
                        Unused portion from last payment
                    </p>
                </div>
                <hr className="mt-4 mb-2"></hr>
                <div className="flex justify-between gap-3 items-center">
                    <h6 className="font-medium text-[22px] text-[#00000099]">
                        Total Amount
                    </h6>
                    <h6 className="font-medium text-[22px] text-[#000000DE]">
                        {record?.amount?.total_amount ?? '$0.00'}
                    </h6>
                </div>
            </div>
            <div className="flex flex-col items-end justify-start leading-tight mt-8">
                <h4 className="text-[44px] text-[#000000DE] leading-[1]">
                    <span className="text-sm text-[#00000099]">
                        {record?.is_upgrading_plan
                            ? 'Upgrading plan at'
                            : 'New plan at'}{' '}
                        <br />
                    </span>
                    US{record?.amount?.total_amount ?? '$0.00'}
                </h4>
                <p className="text-sm text-[#00000099]">
                    {getPlanDurationText(record)}
                </p>
            </div>
        </>
    );
};
