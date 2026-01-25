import * as yup from 'yup';
import {
    CustomButton,
    FloatingLabelInput,
    FloatingLabelSelect,
} from '../../../../ui';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { BrandDetails } from '../add-brand.types';
import { useCallback } from 'react';
import { useCreateBrand } from '../api';
import toastHelper from '../../../../lib/tostify.helper';
import { industriesOptions } from '../../../../shared';

const schema = yup.object().shape({
    brand_name: yup
        .string()
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        ),
    industry: yup
        .string()
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        ),
    bio: yup
        .string()
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        ),
});

interface BrandDetailsFormProps {
    defaultValues: BrandDetails;
    onContinue: (data: BrandDetails) => void;
    onCancel?: () => void;
}

export const BrandDetailsForm = ({
    defaultValues,
    onContinue,
    onCancel,
}: Readonly<BrandDetailsFormProps>) => {
    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isValid },
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues,
        mode: 'onChange',
    });

    const { mutateAsync: createBrand, isPending } = useCreateBrand();

    const onSubmit = useCallback(
        (data: BrandDetails) => {
            createBrand(data, {
                onSuccess: () => {
                    onContinue(data);
                },
                onError: (error) => {
                    const detail =
                        error.response?.data?.detail ??
                        'Failed to create brand';
                    toastHelper.error(detail);
                },
            });
        },
        [createBrand, onContinue]
    );
    return (
        <div>
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-6 w-full"
            >
                <FloatingLabelInput
                    label="Brand Name"
                    type="text"
                    {...register('brand_name')}
                    labelBackground="#FAFAFA"
                    error={errors.brand_name?.message}
                />
                <Controller
                    name="industry"
                    control={control}
                    render={({ field }) => (
                        <FloatingLabelSelect
                            name="industry"
                            label="Industry"
                            error={errors.industry?.message}
                            options={industriesOptions}
                            value={field.value}
                            onChange={field.onChange}
                            labelBackground="#FAFAFA"
                        />
                    )}
                />
                <FloatingLabelInput
                    label="Brand Bio"
                    type="text"
                    {...register('bio')}
                    error={errors.bio?.message}
                    labelBackground="#FAFAFA"
                />
                <div className="flex justify-end items-center gap-4">
                    <CustomButton
                        disabled={isPending}
                        variant="outlineNoBorder"
                        onClick={onCancel}
                        className="text-sm font-medium text-gray-700"
                    >
                        Cancel
                    </CustomButton>
                    <CustomButton
                        disabled={!isValid}
                        variant="primary"
                        type="submit"
                        className="text-sm font-medium text-gray-700"
                        isSubmitting={isPending}
                    >
                        Next
                    </CustomButton>
                </div>
            </form>
        </div>
    );
};
