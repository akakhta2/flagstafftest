import { useCallback, useState } from 'react';

import { useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
    CardCvcElement,
    CardExpiryElement,
    CardNumberElement,
    useElements,
    useStripe,
} from '@stripe/react-stripe-js';
import clsx from 'clsx';
import * as yup from 'yup';

import { CustomButton, FloatingLabelInput, FloatingLabelSelect } from '..';
import {
    countries,
    PurchaseBundlesPayload,
    QueryKeys,
    usePurchaseBundle,
} from '../../shared';
import toastHelper from '../../lib/tostify.helper';

import banner from '../../assets/images/pngs/purchase-bundle-banner.png';
import CoinsIcon from '../../assets/images/svgs/coins.svg';
import CardIcon from '../../assets/images/svgs/card.svg';

export type AccountType = 'REGULAR' | 'PREMIUM';
export type CreditAmount = 20 | 50 | 100;

const schema = yup.object({
    cardHolderName: yup.string().required('Cardholder name is required'),
    country: yup.string().required('Country is required'),
});

interface PurchaseBundlesProps {
    onPurchase?: () => void;
}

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

export const PurchaseCredits = ({
    onPurchase,
}: Readonly<PurchaseBundlesProps>) => {
    const queryClient = useQueryClient();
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

    const [credits, setCredits] = useState<CreditAmount>(null);
    const [isLoading, setIsLoading] = useState(false);

    const { mutateAsync } = usePurchaseBundle();

    const handlePurchase = useCallback(
        async (values) => {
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

                const payload: PurchaseBundlesPayload = {
                    bundle_size: String(credits),
                    payment_method_id: paymentMethod.id,
                };

                const response = await mutateAsync(payload);

                if (!response?.client_secret) {
                    toastHelper.error('No client secret returned from server');
                    return;
                }

                let result = await stripe.confirmCardPayment(
                    response.client_secret
                );
                if (result.error) {
                    toastHelper.error(result.error.message);
                } else if (result.paymentIntent?.status === 'succeeded') {
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_TEAM_MEMBER_PROFILE_DATA],
                    });
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_CREDIT_USAGE_BREAKDOWN],
                    });
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_SUBSCRIPTIONS_AND_PAYMENT],
                    });
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_CREDITS_DETAIL],
                    });
                    toastHelper.success('Credits purchased successfully');
                    onPurchase?.();
                }
            } catch (error) {
                const detail =
                    error.response?.data?.detail ?? 'Credits purchased failed';
                toastHelper.error(detail);
            } finally {
                setIsLoading(false);
            }
        },
        [credits, elements, mutateAsync, onPurchase, queryClient, stripe]
    );

    const shouldDisablePurchaseButton =
        !stripe || !elements || !isValid || !credits || isLoading;

    return (
        <div className="mt-2 space-y-4">
            <div>
                <img src={banner} alt="banner" className="w-full" />
            </div>

            <div className="flex gap-3 mb-4">
                {[20, 50, 100].map((value) => (
                    <button
                        key={value}
                        onClick={() => setCredits(value as CreditAmount)}
                        className={clsx(
                            'flex-1 border rounded-lg py-3 text-sm font-medium flex items-center justify-center gap-2',
                            credits === value
                                ? 'border-[#3D40C6] bg-[#F3F4FF]'
                                : 'border-gray-200'
                        )}
                    >
                        <img
                            src={CoinsIcon}
                            alt="coins"
                            className="inline-block"
                        />{' '}
                        {value}
                    </button>
                ))}
            </div>
            <h4>Billing Details</h4>
            <form onSubmit={handleSubmit(handlePurchase)}>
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
                    isSubmitting={isLoading}
                    disabled={shouldDisablePurchaseButton}
                >
                    Purchase Credit
                </CustomButton>
            </form>
        </div>
    );
};
