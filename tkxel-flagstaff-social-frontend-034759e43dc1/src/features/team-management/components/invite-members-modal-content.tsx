import { useEffect, useState, useCallback, useMemo } from 'react';

import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import * as yup from 'yup';

import {
    useEditProfile,
    useGetBrandsAndRolesOptions,
    useInviteTeamMember,
} from '../api';
import { InviteTeamMemberPayload } from '../team-management.types';
import {
    CustomButton,
    FloatingLabelInput,
    FloatingLabelSelect,
    Loader,
} from '../../../ui';
import { ProfileRoleLabels, QueryKeys, SelectItem } from '../../../shared';
import toastHelper from '../../../lib/tostify.helper';

const RolesLabelMap: Record<ProfileRoleLabels, string> = {
    'Brand Admin': 'Admin',
    Manager: 'Manager',
    'Team Member': 'Team Member',
    'View Only': 'View Only',
    'Enterprise Admin': 'Admin',
    'Flagstaff Social Admin': 'Flagstaff Social Admin',
};

const schema = yup.object().shape({
    email: yup
        .string()
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        )
        .matches(
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
            'Please enter a valid email address.'
        ),
    role: yup.string().required('Please select a role'),
    brand_id: yup.number().required('Please select a brand'),
});

interface InviteTeamMembersModalContentProps {
    defaultValues?: InviteTeamMemberPayload;
    closeModal: () => void;
}

export const InviteMembersModalContent = ({
    closeModal,
    defaultValues,
}: Readonly<InviteTeamMembersModalContentProps>) => {
    const queryClient = useQueryClient();

    const { mutate, isPending } = useInviteTeamMember();
    const { mutate: mutateProfile, isPending: isEditProfilePending } =
        useEditProfile();
    const { data, isLoading, isError, error } = useGetBrandsAndRolesOptions();

    const [rolesOptions, setRolesOptions] = useState<SelectItem[]>([]);
    const [brandsOptions, setBrandsOptions] = useState<SelectItem[]>([]);

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
        control,
        setValue,
    } = useForm<InviteTeamMemberPayload>({
        defaultValues,
        resolver: yupResolver(schema),
        mode: 'onChange',
    });

    const onSubmit = useCallback(
        (formData: InviteTeamMemberPayload) => {
            const payload: InviteTeamMemberPayload = {
                email: formData.email,
                role: formData.role,
                brand_id: formData.brand_id,
            };

            const invalidateQueries = () => {
                queryClient.invalidateQueries({
                    queryKey: [QueryKeys.GET_TEAM_MEMBERS],
                });
                queryClient.invalidateQueries({
                    queryKey: [QueryKeys.GET_TEAM_MEMBER_PROFILE_DATA],
                });
            };

            const onSuccess = (message: string) => {
                invalidateQueries();
                toastHelper.success(message);
                closeModal();
            };

            const onError = (err: any, fallback: string) => {
                const detail = err?.response?.data?.detail ?? fallback;
                toastHelper.error(detail);
            };

            if (defaultValues) {
                mutateProfile(payload, {
                    onSuccess: (res) =>
                        onSuccess(
                            res?.message ?? 'Profile updated successfully!'
                        ),
                    onError: (err) => onError(err, 'Profile update failed'),
                });
            } else {
                mutate(payload, {
                    onSuccess: () => onSuccess('Invitation sent successfully!'),
                    onError: (err) => onError(err, 'Invitation failed'),
                });
            }
        },
        [mutate, mutateProfile, queryClient, closeModal, defaultValues]
    );

    useEffect(() => {
        if (isError) {
            const detail =
                error?.response?.data?.detail ??
                'Unable to get Roles and Brands';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    useEffect(() => {
        if (!data) return;

        const roles: SelectItem[] = data.allowed_roles.map((role) => ({
            label: RolesLabelMap[role],
            value: role,
        }));

        const brands: SelectItem[] = data.allowed_brands.map((brand) => ({
            label: brand?.name,
            value: brand?.id,
        }));

        setRolesOptions(roles);
        setBrandsOptions(brands);

        if (!defaultValues?.brand_id && brands.length > 0) {
            setValue('brand_id', brands[0].value as number, {
                shouldValidate: true,
            });
        }
    }, [data, defaultValues?.brand_id, setValue]);

    const isSubmitting = isPending || isEditProfilePending;
    const disableForm = isSubmitting || isLoading;

    const formDescription = useMemo(
        () =>
            defaultValues
                ? ''
                : 'Add your manager, admin or anyone who can help get you up and running.',
        [defaultValues]
    );

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-6">
                <Loader />
            </div>
        );
    }

    return (
        <div>
            {formDescription && (
                <p className="text-sm text-[#4B5565] leading-[143%] tracking-[0.17px]">
                    {formDescription}
                </p>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4 w-full mx-auto mt-6"
            >
                <FloatingLabelInput
                    label="Email"
                    type="email"
                    {...register('email')}
                    error={errors.email?.message}
                    labelBackground="#FFFFFF"
                    disabled={!!defaultValues?.email}
                />

                <Controller
                    name="role"
                    control={control}
                    render={({ field }) => (
                        <FloatingLabelSelect
                            name="role"
                            label="Role"
                            error={errors.role?.message}
                            options={rolesOptions}
                            value={field.value}
                            onChange={field.onChange}
                            labelBackground="#FFFFFF"
                        />
                    )}
                />

                <Controller
                    name="brand_id"
                    control={control}
                    render={({ field }) => (
                        <FloatingLabelSelect
                            name="associatedBrands"
                            label="Associated Brand"
                            error={errors.brand_id?.message}
                            options={brandsOptions}
                            value={field.value || ''}
                            onChange={field.onChange}
                            labelBackground="#FFFFFF"
                        />
                    )}
                />

                <div className="flex justify-end items-center gap-4">
                    <CustomButton
                        variant="outlineNoBorder"
                        disabled={disableForm}
                        onClick={closeModal}
                        className="text-sm font-medium text-gray-700"
                    >
                        Cancel
                    </CustomButton>
                    <CustomButton
                        disabled={!isValid || disableForm}
                        variant="primary"
                        type="submit"
                        className="text-sm font-medium text-gray-700"
                        isSubmitting={isSubmitting}
                    >
                        {defaultValues ? 'Update Profile' : 'Send Invite'}
                    </CustomButton>
                </div>
            </form>
        </div>
    );
};
