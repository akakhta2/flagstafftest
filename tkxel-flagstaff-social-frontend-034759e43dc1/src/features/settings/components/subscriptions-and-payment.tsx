import { lazy, Suspense, useCallback, useEffect } from 'react';

import { Loader, Modal } from '../../../ui';
import { useGetSubscriptionsAndPayments } from '../api';
import { MemoizedCurrentPlan } from './current-plan';
import {
    MemoizedCredits,
    MemoizedBillingDetails,
    MemoizedInvoicesTable,
    MemoizedPurchaseSubscription,
} from '.';
import {
    SubscriptionAndPaymentsProvider,
    useSubscriptionAndPaymentsContext,
} from '../providers';
import toastHelper from '../../../lib/tostify.helper';

const AvailablePlansModalContent = lazy(
    () => import('./available-plans-modal')
);

const SubscriptionsAndPayment = () => {
    const {
        previewUpgradeSubscriptionSummary,
        showAvailablePlansModal,
        setShowAvailablePlansModal,
    } = useSubscriptionAndPaymentsContext();

    const { data, isFetching, isLoading, isError, error } =
        useGetSubscriptionsAndPayments();

    const onChangePlan = useCallback(() => {
        setShowAvailablePlansModal(true);
    }, [setShowAvailablePlansModal]);

    useEffect(() => {
        if (error && isError) {
            toastHelper.error(
                error.response?.data?.detail ??
                    'Failed to load subscriptions and payment detail'
            );
        }
    }, [error, isError]);

    const shouldShowLoader = isFetching || isLoading;

    return (
        <>
            {previewUpgradeSubscriptionSummary ? (
                <MemoizedPurchaseSubscription
                    record={previewUpgradeSubscriptionSummary}
                    onChangePlanClick={() => setShowAvailablePlansModal(true)}
                />
            ) : (
                <div className="w-full md:w-10/12 bg-[#FFFFFFCC] rounded-xl py-4 px-6 min-h-[calc(100vh-80px)]">
                    <h5 className="font-medium text-[22px] text-[#000000DE]">
                        Subscription & Payment
                    </h5>
                    {shouldShowLoader && (
                        <div className="h-full flex items-center justify-center">
                            <Loader message="Loading Subscription and Payment Detail" />
                        </div>
                    )}
                    {!shouldShowLoader &&
                        Object.keys(data ?? {}).length > 0 && (
                            <>
                                <MemoizedCurrentPlan
                                    planDetail={data?.current_plan}
                                    handleChangePlanClick={onChangePlan}
                                />
                                <MemoizedCredits
                                    credits={data?.credits_usage}
                                />
                                <MemoizedBillingDetails
                                    data={data?.billing_details}
                                />
                                <MemoizedInvoicesTable data={data?.invoices} />
                            </>
                        )}
                </div>
            )}

            {showAvailablePlansModal && (
                <Modal
                    isOpen={showAvailablePlansModal}
                    onClose={() => setShowAvailablePlansModal(false)}
                    title="Available Plans"
                    className="!max-w-[1200px]"
                    closeOnBackdropClick={false}
                >
                    <Suspense
                        fallback={
                            <div className="p-10">
                                <Loader message="Loading Plans" />
                            </div>
                        }
                    >
                        <AvailablePlansModalContent
                            currentPlan={data?.current_plan}
                        />
                    </Suspense>
                </Modal>
            )}
        </>
    );
};

const SubscriptionAndPaymentWrapper = () => {
    return (
        <SubscriptionAndPaymentsProvider>
            <SubscriptionsAndPayment />
        </SubscriptionAndPaymentsProvider>
    );
};

export default SubscriptionAndPaymentWrapper;
