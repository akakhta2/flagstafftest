import { useEffect } from 'react';

import { useNavigate } from 'react-router-dom';

import { CustomButton, Loader } from '../../../../ui';
import { TAX_PRICE } from '../signup.constants';
import { PlanData } from '../signup.types';
import { OrderSummary } from './order-summary';
import { PagesRoutes } from '../../../../routes';
import { useGetLoggedInUserProfileData } from '../api';
import { PlanDuration, StorageKeys, useStorage } from '../../../../shared';
import toastHelper from '../../../../lib/tostify.helper';

import Success from '../../../../assets/images/gifs/success.gif';

interface PurchaseSuccessProps {
    stepData: PlanData;
}

export const PurchaseSuccess = ({
    stepData,
}: Readonly<PurchaseSuccessProps>) => {
    const { data, isLoading, isError, error } = useGetLoggedInUserProfileData();
    const navigate = useNavigate();
    const { setMultipleItems } = useStorage();
    const { plan, selectedDuration } = stepData;

    const planPrice =
        selectedDuration === PlanDuration.ANNUAL
            ? plan.pricePerYear
            : plan.pricePerMonth;

    const orderSummary = [
        { name: plan.name, price: planPrice },
        { name: 'Tax%', price: TAX_PRICE },
    ];

    const navigateToSocialAccounts = () => {
        navigate(`../../${PagesRoutes.SOCIAL_ACCOUNTS}`);
    };

    useEffect(() => {
        if (data) {
            setMultipleItems({
                [StorageKeys.USER_NAME]: data.name,
                [StorageKeys.BRAND_NAME]: data.brand,
                [StorageKeys.USER_ROLE]: data.role,
                [StorageKeys.TENANT_TYPE]: data.tenant_type,
            });
        }
    }, [data, setMultipleItems]);

    useEffect(() => {
        if (isError) {
            const detail =
                error?.response?.data?.detail ?? 'Unable to get team members';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    return (
        <div className="flex justify-center px-3 py-6 relative z-10">
            {isLoading && (
                <div className="flex items-center justify-center py-6">
                    <Loader />
                </div>
            )}
            {!isLoading && !isError && data && (
                <div className="flex flex-col md:max-w-[400px] bg-white rounded-xl px-6 w-full">
                    <img
                        src={Success}
                        alt="success"
                        className="space-y-4 w-36 h-36 mx-auto"
                    />
                    <h2 className="text-center text-[#263238] font-medium text-[22px] leading-[124%] tracking-[0.25px]">
                        Thank you
                    </h2>
                    <p className="text-center text-[#263238] text-sm leading-[150%] tracking-[0.15px]">
                        Congratulations! You are now subscribed to our{' '}
                        <span className="text-[#000000DE] font-bold mt-1">
                            {plan.name}
                        </span>{' '}
                        Plan, We are thrilled to have you as a part of our
                        community
                    </p>
                    <OrderSummary
                        planPrice={planPrice}
                        orderSummary={orderSummary}
                        wrapperClasses="p-4 bg-[#F8FAFC] rounded-lg spacer-y-3 mt-4"
                        headingClasses="font-medium text-base text-[#000000DE] leading-[150%] tracking-[0.15px]"
                        totalAmoutClasses="text-[#000000DE] text-[18px] font-medium leading-[160%] tracking-[0.15px]"
                        totalAmountTextClasses="text-[#00000099] text-[18px] font-medium leading-[160%] tracking-[0.15px]"
                        summaryItemNameClasses="text-[#00000099] text-sm leading-[143%] tracking-[0.17px]"
                        summaryItemPriceClasses="text-[#000000DE] text-sm leading-[143%] tracking-[0.17px]"
                    />
                    <CustomButton
                        variant="primary"
                        className="w-full my-6"
                        onClick={navigateToSocialAccounts}
                    >
                        Continue
                    </CustomButton>
                </div>
            )}
        </div>
    );
};
