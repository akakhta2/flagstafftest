import { useMemo, useState } from 'react';

import {
    useStripe,
    useElements,
    CardNumberElement,
} from '@stripe/react-stripe-js';
import * as yup from 'yup';
import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import {
    BillingForm,
    PurchasePlanHeader,
    PurchaseSuccess,
    SelectedPlanDetail,
} from '.';
import { BillingFormValues, BillingPayload, StepsData } from '../signup.types';
import toastHelper from '../../../../lib/tostify.helper';
import { useProcessBilling } from '../api';
import { PlanName } from '../../../../shared';

const schema = yup.object({
    cardHolderName: yup.string().required('Cardholder name is required'),
    country: yup.string().required('Country is required'),
});

interface BillingProps {
    defaultValues: BillingFormValues;
    onContinue: (data: BillingFormValues) => void;
    onBack?: () => void;
    stepsData: StepsData;
}

export const Billing = ({
    onBack,
    onContinue,
    stepsData,
    defaultValues,
}: Readonly<BillingProps>) => {
    const [isPaymentSuccess, setIsPaymentSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { mutateAsync } = useProcessBilling();
    const stripe = useStripe();
    const elements = useElements();
    const stepThreeData = useMemo(() => stepsData.stepThreeData, [stepsData]);

    const methods = useForm<BillingFormValues>({
        resolver: yupResolver(schema),
        mode: 'onChange',
        defaultValues,
    });

    const handlePayment = async (values: BillingFormValues) => {
        if (!stripe || !elements) return;

        const cardNumberElement = elements.getElement(CardNumberElement);

        if (!cardNumberElement) return;

        setIsLoading(true);

        try {
            const { error: paymentMethodError, paymentMethod } =
                await stripe.createPaymentMethod({
                    type: 'card',
                    card: cardNumberElement,
                    billing_details: {
                        name: values.cardHolderName,
                        address: { country: values.country },
                    },
                });
            if (paymentMethodError) {
                toastHelper.error(paymentMethodError.message);
                return;
            }

            const payload: BillingPayload = {
                plan_id: stepThreeData.plan.plan_id,
                plan_type: stepThreeData.selectedDuration.toLowerCase(),
                paymentMethodId: paymentMethod.id,
            };

            const response = await mutateAsync(payload);

            if (!response?.client_secret) {
                if (stepThreeData.plan.name === PlanName.Trial) {
                    onContinue(values);
                    setIsPaymentSuccess(true);
                } else {
                    toastHelper.error('No client secret returned from server');
                }
                return;
            }

            let result;
            if (response.pendingSetupIntentClientSecret) {
                result = await stripe.confirmCardSetup(
                    response.client_secret.client_secret,
                    {
                        payment_method: paymentMethod.id,
                    }
                );
            } else {
                result = await stripe.confirmCardPayment(
                    response.client_secret.client_secret
                );
            }

            if (result.error) {
                toastHelper.error(result.error.message);
            } else if (
                result.paymentIntent?.status === 'succeeded' ||
                result.setupIntent?.status === 'succeeded'
            ) {
                onContinue(values);
                setIsPaymentSuccess(true);
            }
        } catch (error) {
            const detail = error.response?.data?.detail ?? 'Payment failed';
            toastHelper.error(detail);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {isPaymentSuccess ? (
                <PurchaseSuccess stepData={stepThreeData} />
            ) : (
                <div className="flex flex-col min-h-[calc(100vh-48px)] md:min-w-full px-3 lg:px-28 py-6 gap-3 relative z-10">
                    <PurchasePlanHeader
                        title="Add billing details for Starter"
                        subtitle="Proceed the payment to get started with Flagstaff social"
                        onBack={onBack}
                    />
                    <FormProvider {...methods}>
                        <form onSubmit={methods.handleSubmit(handlePayment)}>
                            <div className="flex flex-col lg:flex-row gap-8">
                                <BillingForm />
                                <SelectedPlanDetail
                                    handleChangePlan={onBack}
                                    stepData={stepThreeData}
                                    isLoading={isLoading}
                                    shouldDisabled={
                                        !stripe ||
                                        !elements ||
                                        !methods.formState.isValid
                                    }
                                />
                            </div>
                        </form>
                    </FormProvider>
                </div>
            )}
        </>
    );
};
