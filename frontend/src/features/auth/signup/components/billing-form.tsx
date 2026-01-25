import {
    CardCvcElement,
    CardExpiryElement,
    CardNumberElement,
} from '@stripe/react-stripe-js';
import { Controller, useFormContext } from 'react-hook-form';

import { FloatingLabelInput, FloatingLabelSelect } from '../../../../ui';
import { countries } from '../../../../shared';

import Lock from '../../../../assets/images/svgs/lock.svg';
import CardIcon from '../../../../assets/images/svgs/card.svg';

export const BillingForm = () => {
    const {
        register,
        formState: { errors },
        control,
    } = useFormContext();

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

    return (
        <div className="space-y-4 w-full lg:w-1/2 px-3">
            <h2 className="text-[18px] text-[#000000DE] font-medium leading-[160%] tracking-[0.15px]">
                Payment Details
            </h2>

            <FloatingLabelInput
                label="Cardholder Name"
                type="text"
                {...register('cardHolderName')}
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
                <div className="border w-1/2 border-[#545BD16B] rounded-lg px-3  h-14">
                    <CardExpiryElement options={inputStyle} />
                </div>

                <div className="border w-1/2 border-[#545BD16B] rounded-lg px-3  h-14">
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
                        labelBackground="#F0F0F3"
                    />
                )}
            />

            <p className="text-sm leading-[143%] tracking-[0.17px] text-[#00000099]">
                By providing your card information, you allow Flagstaff Social
                to charge your card for future payments in accordance with their
                terms.
            </p>
            <div className="flex gap-2 items-baseline">
                <img src={Lock} alt="lock" />
                <p className="text-sm leading-[143%] tracking-[0.17px] text-[#00000099]">
                    Your payment data will be processed and{' '}
                    <span className="font-medium underline text-[#000000DE]">
                        secured by Stripe
                    </span>{' '}
                    and their stringent level of certification.
                </p>
            </div>
        </div>
    );
};
