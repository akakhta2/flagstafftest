import { useCallback, useState } from 'react';

import {
    CardCvcElement,
    CardExpiryElement,
    CardNumberElement,
    useElements,
    useStripe,
} from '@stripe/react-stripe-js';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQueryClient } from '@tanstack/react-query';
import * as yup from 'yup';

import {
    CustomButton,
    FloatingLabelInput,
    FloatingLabelSelect,
    Switch,
} from '../../../ui';
import { countries, PlanDurationLower, QueryKeys } from '../../../shared';
import { useProcessPayment } from '../api';
import { useSubscriptionAndPaymentsContext } from '../providers';
import toastHelper from '../../../lib/tostify.helper';

import CardIcon from '../../../assets/images/svgs/card.svg';

const schema = yup.object({
    cardHolderName: yup.string().required('Cardholder name is required'),
    country: yup.string().required('Country is required'),
});

interface SubscriptionPlanUpdatePaymentProps {
    planId: string;
    planType: PlanDurationLower;
}

export const SubscriptionPlanUpdatePayment = ({
    planId,
    planType,
}: Readonly<SubscriptionPlanUpdatePaymentProps>) => {
    const queryClient = useQueryClient();
    const stripe = useStripe();
    const elements = useElements();
    const { setPreviewUpgradeSubscriptionSummary } =
        useSubscriptionAndPaymentsContext();

    const [shouldUseSameCard, setShouldUseSameCard] = useState(true);

    const { mutateAsync, isPending } = useProcessPayment();

    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isValid },
    } = useForm({
        resolver: yupResolver(schema),
        mode: 'onChange',
    });

    const [loading, setLoading] = useState(false);

    const inputStyle = {
        style: {
            base: {
                fontSize: '14px',
                color: '#32325d',
                lineHeight: '56px',
                height: '56px',
                '::placeholder': { color: 'rgb(156 163 175)' },
            },
            invalid: { color: '#e53e3e' },
        },
    };

    const handlePaymentWithExistingCard = useCallback(() => {
        mutateAsync(
            {
                new_plan_id: planId,
                new_plan_type: planType,
            },
            {
                onSuccess: (response) => {
                    toastHelper.success(
                        response?.message ??
                            'Payment has been set successfully!'
                    );
                    setPreviewUpgradeSubscriptionSummary(null);
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_SUBSCRIPTIONS_AND_PAYMENT],
                    });
                },
                onError: (err) => {
                    const detail =
                        err.response?.data?.detail ?? 'Payment failed';
                    toastHelper.error(detail);
                },
            }
        );
    }, [
        mutateAsync,
        planId,
        planType,
        queryClient,
        setPreviewUpgradeSubscriptionSummary,
    ]);

    const handlePayment = async (values) => {
        if (!stripe || !elements) return;
        const cardNumberElement = elements.getElement(CardNumberElement);
        if (!cardNumberElement) return;
        setLoading(true);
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
            const payload = {
                new_plan_id: planId,
                new_plan_type: planType,
                paymentMethodId: paymentMethod.id,
            };
            const response = await mutateAsync(payload);
            if (response?.payment_completed) {
                setPreviewUpgradeSubscriptionSummary(null);
                queryClient.invalidateQueries({
                    queryKey: [QueryKeys.GET_SUBSCRIPTIONS_AND_PAYMENT],
                });
                toastHelper.success(
                    response?.message ?? 'Payment has been set successfully!'
                );
            } else {
                toastHelper.error(
                    response?.message ?? 'Payment failed, please try again'
                );
            }
        } catch (error) {
            const detail = error.response?.data?.detail ?? 'Payment failed';
            toastHelper.error(detail);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className=" bg-[#FFFFFFFF] shadow-[-3px_0px_20px_#0000001A] rounded-xl p-4">
            <div className="flex gap-2 items-center justify-between mb-4 flex-wrap">
                <h2 className="text-[18px] text-[#000000DE] font-medium leading-[160%] tracking-[0.15px]">
                    Payment Details
                </h2>
                <div>
                    <Switch
                        label="Use same card"
                        checkedState={shouldUseSameCard}
                        onChangeState={setShouldUseSameCard}
                    />
                </div>
            </div>
            {shouldUseSameCard ? (
                <div className="flex-shrink-0 flex-grow">
                    <CustomButton
                        className="w-full"
                        type="button"
                        onClick={handlePaymentWithExistingCard}
                        isSubmitting={isPending}
                    >
                        Pay
                    </CustomButton>
                </div>
            ) : (
                <form onSubmit={handleSubmit((value) => handlePayment(value))}>
                    <div className="space-y-4 w-full mb-6 ">
                        <FloatingLabelInput
                            label="Cardholder Name"
                            type="text"
                            {...register('cardHolderName')}
                            labelBackground="#FFFFFFFF"
                            error={errors.cardHolderName?.message}
                        />

                        <div className="border border-[#545BD16B] rounded-lg px-3 h-14 relative">
                            <CardNumberElement options={inputStyle} />
                            <img
                                src={CardIcon}
                                alt="card"
                                className="absolute right-3 top-5"
                            />
                        </div>

                        <div className="flex gap-2">
                            <div className="border w-1/2 border-[#545BD16B] rounded-lg px-3 h-14">
                                <CardExpiryElement options={inputStyle} />
                            </div>

                            <div className="border w-1/2 border-[#545BD16B] rounded-lg px-3 h-14">
                                <CardCvcElement options={inputStyle} />
                            </div>
                        </div>

                        <Controller
                            name="country"
                            control={control}
                            render={({ field }) => (
                                <FloatingLabelSelect
                                    name="country"
                                    label="Country"
                                    error={errors.country?.message}
                                    options={countries}
                                    value={field.value}
                                    searchable={true}
                                    onChange={field.onChange}
                                    labelBackground="#FFFFFFFF"
                                />
                            )}
                        />
                    </div>
                    <CustomButton
                        className="w-full"
                        type="submit"
                        isSubmitting={loading}
                        disabled={!stripe || !elements || !isValid || loading}
                    >
                        Pay
                    </CustomButton>
                </form>
            )}
        </div>
    );
};
