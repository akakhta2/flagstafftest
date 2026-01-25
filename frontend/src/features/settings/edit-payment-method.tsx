import { useState } from 'react';

import {
    CardCvcElement,
    CardExpiryElement,
    CardNumberElement,
    useElements,
    useStripe,
} from '@stripe/react-stripe-js';
import { useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQueryClient } from '@tanstack/react-query';
import * as yup from 'yup';

import {
    CustomButton,
    FloatingLabelInput,
    FloatingLabelSelect,
} from '../../ui';
import { useEditPaymentMethod } from './api';
import { PagesRoutes } from '../../routes';
import { countries, QueryKeys } from '../../shared';
import toastHelper from '../../lib/tostify.helper';

import CardIcon from '../../assets/images/svgs/card.svg';

const schema = yup.object({
    cardHolderName: yup.string().required('Cardholder name is required'),
    country: yup.string().required('Country is required'),
});

const EditPaymentMethod = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const stripe = useStripe();
    const elements = useElements();

    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isValid },
    } = useForm({
        resolver: yupResolver(schema),
        mode: 'onChange',
    });

    const { mutateAsync } = useEditPaymentMethod();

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

    const handlePaymentMethodUpdate = async (values) => {
        if (!stripe || !elements) return;

        const cardNumberElement = elements.getElement(CardNumberElement);

        if (!cardNumberElement) return;

        setLoading(true);

        try {
            // Step 1: Create a PaymentMethod with Stripe.js
            const { error: paymentMethodError, paymentMethod } =
                await stripe.createPaymentMethod({
                    type: 'card',
                    card: cardNumberElement,
                    billing_details: {
                        name: values.cardHolderName,
                        address: {
                            country: values.country,
                        },
                    },
                });

            if (paymentMethodError) {
                toastHelper.error(paymentMethodError.message);
                return;
            }

            if (!paymentMethod?.id) {
                toastHelper.error('Failed to create payment method');
                return;
            }

            // Step 2: Send the PaymentMethod ID to your backend
            const response = await mutateAsync({
                paymentMethodId: paymentMethod.id,
            });
            if (response.message && response?.success) {
                queryClient.invalidateQueries({
                    queryKey: [QueryKeys.GET_SUBSCRIPTIONS_AND_PAYMENT],
                });
                navigate(PagesRoutes.SETTINGS);
                toastHelper.success('Payment method updated successfully!');
            } else {
                toastHelper.error('Failed to update payment method');
            }
        } catch (error) {
            console.error('Error updating payment method:', error);
            const detail =
                error.response?.data?.detail ||
                error.response?.data?.message ||
                error.message ||
                'Failed to update payment method';
            toastHelper.error(detail);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className=" bg-[#FFFFFFFF] rounded-xl p-4 flex flex-col items-center justify-center gap-2 min-h-[calc(100vh-90px)] relative z-10">
            <form
                onSubmit={handleSubmit((value) =>
                    handlePaymentMethodUpdate(value)
                )}
            >
                <div className="space-y-4 w-full md:min-w-96 mb-6 ">
                    <h2 className="text-[18px] text-[#000000DE] font-medium leading-[160%] tracking-[0.15px]">
                        Payment Details
                    </h2>

                    <FloatingLabelInput
                        label="Cardholder Name"
                        type="text"
                        {...register('cardHolderName')}
                        labelBackground="#FFFFFFFF"
                        error={errors.cardHolderName?.message as string}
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
                                error={errors.country?.message as string}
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
                    Save Card
                </CustomButton>
            </form>
        </div>
    );
};

export default EditPaymentMethod;
