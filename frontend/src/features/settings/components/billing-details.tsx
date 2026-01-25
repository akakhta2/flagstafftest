import { memo, useCallback } from 'react';

import { useNavigate } from 'react-router-dom';

import { CustomButton } from '../../../ui';
import { SubscriptionsAndPaymentResponse } from '../settings.types';
import { PagesRoutes } from '../../../routes';

interface BillingDetailsProps {
    data: SubscriptionsAndPaymentResponse['billing_details'];
}

const BillingDetails = ({ data }: Readonly<BillingDetailsProps>) => {
    const navigate = useNavigate();

    const onEditPaymentDetailsClick = useCallback(() => {
        navigate(PagesRoutes.EDIT_PAYMENT_DETAIL);
    }, [navigate]);

    return (
        <div className="mt-6">
            <h6 className="font-medium text-base text-[#000000DE] tracking-[0.15px] mb-2">
                Billing Details
            </h6>
            <div className="border border-[#9AA4B21A] rounded-xl p-4 flex flex-col lg:flex-row gap-8 lg:items-center bg-white">
                <div>
                    <h6 className="text-sm text-[#00000099]">Billing info</h6>
                    <span className="text-base font-medium text-[#000000DE]">
                        {data?.email ?? '---'}
                    </span>
                </div>
                <div>
                    <h6 className="text-sm text-[#00000099]">Card</h6>
                    <span className="text-base font-medium text-[#000000DE]">
                        {data?.card ?? '---'}
                    </span>
                </div>
                <div>
                    <h6 className="text-sm text-[#00000099]">Next Payment</h6>
                    <span className="text-base font-medium text-[#000000DE]">
                        {data?.next_payment ?? '---'}
                    </span>
                </div>
                <div className="grow text-right">
                    <CustomButton
                        variant="outline"
                        className="w-full lg:w-fit"
                        onClick={onEditPaymentDetailsClick}
                    >
                        Edit Billing Method
                    </CustomButton>
                </div>
            </div>
        </div>
    );
};

export const MemoizedBillingDetails = memo(BillingDetails);
