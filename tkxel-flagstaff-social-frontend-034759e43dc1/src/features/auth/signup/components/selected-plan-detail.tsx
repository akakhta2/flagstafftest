import { format, addMonths, addYears } from 'date-fns';

import { CustomButton } from '../../../../ui';
import { getPlanDurationText, TAX_PRICE } from '../signup.constants';
import { PlanData } from '../signup.types';
import { OrderSummary } from './order-summary';
import { PlanDuration, PlanName } from '../../../../shared';

import RoundedExclamation from '../../../../assets/images/svgs/rounded-exclamation-with-blue-border.svg';

interface SelectedPlanDetailProps {
    stepData: PlanData;
    isLoading: boolean;
    shouldDisabled?: boolean;
    handleChangePlan?: () => void;
}

export const SelectedPlanDetail = ({
    stepData,
    isLoading,
    shouldDisabled,
    handleChangePlan,
}: Readonly<SelectedPlanDetailProps>) => {
    const { plan, selectedDuration } = stepData;

    const today = new Date();

    const planPrice =
        selectedDuration === PlanDuration.ANNUAL
            ? plan.pricePerYear
            : plan.pricePerMonth;

    const orderSummary = [
        { name: plan.name, price: planPrice },
        { name: 'Tax%', price: TAX_PRICE },
    ];

    const expiryDate =
        selectedDuration === PlanDuration.ANNUAL
            ? addYears(today, 1)
            : addMonths(today, 1);

    return (
        <div className="border rounded-2xl p-6 shadow-md bg-white w-full lg:w-1/2">
            <h2 className="font-medium text-base text-[#000000DE]">
                Plan Details
            </h2>

            {/* Plan Info */}
            <div className="my-4 rounded-xl border border-solid border-[#CDD5DF] p-4">
                <div className="flex items-center justify-between flex-wrap p-4 rounded-xl gap-5 bg-[#FFF2D9] mb-4">
                    <div className="grow">
                        <h3 className="text-[26px] font-medium leading-[124%] tracking-[0.25px] text-[#000000DE]">
                            {plan.name}
                        </h3>
                        <p className="text-sm text-[#00000099] leading-[143%] tracking-[0.17px]">
                            {plan.planDescription}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm leading-[124%] tracking-[0.25px] text-[#00000099]">
                            ${' '}
                            <span className="text-black font-medium text-base">
                                {planPrice}
                            </span>{' '}
                            / {getPlanDurationText(plan.name, selectedDuration)}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="w-3/4">
                        <p className="text-[#00000099] text-sm leading-[143%] tracking-[0.17px]">
                            This plan will remain active until{' '}
                            {plan.name === PlanName.Trial
                                ? 'the trial ends'
                                : format(expiryDate, 'dd MMM yyyy')}
                            , and will then be downgraded and require purchase
                            to use it fully.
                        </p>
                    </div>
                    <div className="w-1/4 text-right">
                        <CustomButton
                            variant="outline"
                            onClick={handleChangePlan}
                        >
                            Change Plan
                        </CustomButton>
                    </div>
                </div>
            </div>

            <OrderSummary
                totalAmoutClasses="text-[#000000DE] text-[32px] font-bold leading-[133%]"
                orderSummary={orderSummary}
                planPrice={planPrice}
                headingClasses="font-medium text-base text-[#000000DE] mb-2"
                totalAmountTextClasses="text-[#000000DE] text-[22px] font-medium leading-[133%]"
                summaryItemNameClasses="text-[#00000099] text-base font-medium leading-[150%] tracking-[0.15px]"
                summaryItemPriceClasses="text-[#000000DE] text-base font-medium leading-[150%] tracking-[0.15px]"
            />

            {plan.name !== PlanName.Trial && (
                <div className="bg-[#F6F7FF] border border-[#545BD1] px-4 py-[6px] rounded-lg my-4 flex items-start gap-2 text-[#545BD1]">
                    <img
                        src={RoundedExclamation}
                        alt="Exclamation"
                        className="mt-1"
                    />
                    <div>
                        <h6 className="font-medium text-base leading-[150%]">
                            Important
                        </h6>
                        <p className="font-medium text-[13px] leading-[143%]">
                            You will be charged every{' '}
                            {selectedDuration === PlanDuration.ANNUAL
                                ? 'year'
                                : 'month'}{' '}
                            until cancelled. Your payment will be charged on{' '}
                            {format(today, 'dd/MM/yyyy')}.
                        </p>
                    </div>
                </div>
            )}

            <CustomButton
                disabled={isLoading || shouldDisabled}
                variant="primary"
                type="submit"
                className="w-full"
                isSubmitting={isLoading}
            >
                Pay Now
            </CustomButton>
        </div>
    );
};
