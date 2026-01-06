import { useCallback, useMemo } from 'react';

import * as yup from 'yup';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import LOGO from '../../../../assets/images/svgs/logo.svg';
import { formatInTimeZone } from 'date-fns-tz';
import {
    CreateTenantPayload,
    ProfileType,
    ProfileTypeData,
    StepsData,
} from '../signup.types';
import { RadioCardGroup } from '.';
import {
    CustomButton,
    FloatingLabelInput,
    FloatingLabelSelect,
    FloatingLabelTextarea,
} from '../../../../ui';
import { profileTypeOptions } from '../signup.constants';
import { useCreateTenant } from '../api';
import toastHelper from '../../../../lib/tostify.helper';

const DEFAULT_PROFILE_TYPE = -1;

const OTHERS_OPTION = 'Others';

const industriesOptions = [
    { label: 'Retail & E-Commerce', value: 'Retail & E-Commerce' },
    { label: 'Consumer Goods', value: 'Consumer Goods' },
    { label: 'Hospitality & Travel', value: 'Hospitality & Travel' },
    {
        label: 'Media, Entertainment & Sports',
        value: 'Media, Entertainment & Sports',
    },
    {
        label: 'Restaurants & Food Services',
        value: 'Restaurants & Food Services',
    },
    { label: 'Real Estate', value: 'Real Estate' },
    { label: 'Healthcare & Wellness', value: 'Healthcare & Wellness' },
    { label: 'Education & E-Learning', value: 'Education & E-Learning' },
    { label: 'Nonprofits & Charities', value: 'Nonprofits & Charities' },
    {
        label: 'Financial Services / Fintech',
        value: 'Financial Services / Fintech',
    },
    { label: 'Automotive', value: 'Automotive' },
    { label: 'Events & Conferences', value: 'Events & Conferences' },
    {
        label: 'Technology & SaaS Companies',
        value: 'Technology & SaaS Companies',
    },
    { label: 'Fashion & Beauty', value: 'Fashion & Beauty' },
    {
        label: 'Marketing & Advertising Agencies',
        value: 'Marketing & Advertising Agencies',
    },
    { label: 'Others', value: OTHERS_OPTION },
];

const goalsOptions = [
    { label: 'Increase Awareness', value: 'Increase Awareness' },
    { label: 'Boost Sales', value: 'Boost Sales' },
    {
        label: 'Track & Analyze Performance',
        value: 'Track & Analyze Performance',
    },
    {
        label: 'Streamline Content Creation',
        value: 'Streamline Content Creation',
    },
    {
        label: 'Automate Posting & Scheduling',
        value: 'Automate Posting & Scheduling',
    },
    {
        label: 'Enhance Team Collaboration',
        value: 'Enhance Team Collaboration',
    },
    // { label: "Others", value: OTHERS_OPTION },
];

const profilesOptions = [
    {
        label: 'Enterprise',
        description: 'Large companies managing multiple brands and accounts',
        value: ProfileType.ENTERPRISE,
    },
    {
        label: 'Brand',
        description: 'Manage one brand, many accounts',
        value: ProfileType.BRAND,
    },
    {
        label: 'Individual',
        description: 'Solo professionals managing single account',
        value: ProfileType.INDIVIDUAL,
    },
];

const schema = yup.object().shape({
    profileType: yup.number().required('Please select a profile type'),
    brandName: yup.string().required('Please enter a brand name'),
    industry: yup.string().required('Please enter an industry'),
    custom_industry: yup.string().when('industry', {
        is: OTHERS_OPTION,
        then: (schema) => schema.required('Please enter your industry'),
        otherwise: (schema) => schema.notRequired(),
    }),
    timeZone: yup.string().required('Please select a time zone'),
    goals: yup
        .array()
        .of(yup.string())
        .min(1, 'Please select at least one goal'),

    custom_goal: yup.string().when('goal', {
        is: OTHERS_OPTION,
        then: (schema) => schema.required('Please enter your goal'),
        otherwise: (schema) => schema.notRequired(),
    }),
    description: yup.string().required('Please enter a description'),
});

interface SelectProfileTypeProps {
    defaultValues: ProfileTypeData;
    onContinue: (data: ProfileTypeData) => void;
    onBack?: () => void;
    stepsData: StepsData;
}

export const SelectProfileType = ({
    defaultValues,
    onContinue,
    onBack,
}: Readonly<SelectProfileTypeProps>) => {
    const { mutate, isPending } = useCreateTenant();

    const {
        register,
        setValue,
        handleSubmit,
        control,
        formState: { errors, isValid },
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues,
        mode: 'onChange',
        reValidateMode: 'onChange',
        shouldUnregister: true,
    });

    const { profileType, industry, goal } = useWatch({
        control,
    }) as { profileType: number; industry: string; goal: string[] };

    const selectedProfileTypeOption = useMemo(() => {
        switch (profileType) {
            case ProfileType.ENTERPRISE:
                return profileTypeOptions.enterprise;
            case ProfileType.INDIVIDUAL:
                return profileTypeOptions.individual;
            case ProfileType.BRAND:
                return profileTypeOptions.brand;
            default:
                return null;
        }
    }, [profileType]);

    const handleBack = useCallback(() => {
        if (profileType > DEFAULT_PROFILE_TYPE) {
            setValue('profileType', undefined);
        } else {
            onBack?.();
        }
    }, [profileType, onBack, setValue]);

    // ✅ Build timezone list (DST-aware)
    const timeZoneOptions = useMemo(() => {
        const now = new Date();
        if (typeof Intl.supportedValuesOf !== 'function') {
            return [{ label: 'UTC', value: 'UTC' }];
        }

        return Intl.supportedValuesOf('timeZone').map((tz) => {
            try {
                const offset = formatInTimeZone(now, tz, 'XXX'); // UTC offset, e.g. -04:00
                const abbrev = formatInTimeZone(now, tz, 'zzz'); // e.g. EDT / EST
                return {
                    label: `${tz} (UTC${offset}, ${abbrev})`,
                    value: tz,
                };
            } catch {
                return { label: tz, value: tz };
            }
        });
    }, []);

    const onSubmit = useCallback(
        (data: ProfileTypeData) => {
            const payload: CreateTenantPayload = {
                tenant_type: data.profileType,
                name: data.brandName,
                industry: data.industry,
                custom_industry: data.custom_industry,
                timezone: data.timeZone,
                goals: data.goals,
                custom_goal: data.custom_goal,
                tell_us_more: data.description,
            };

            mutate(payload, {
                onSuccess: () => {
                    onContinue({ ...data });
                },
                onError: (err) => {
                    const detail =
                        err.response?.data?.detail ?? 'Brand creation Failed';
                    toastHelper.error(detail);
                },
            });
        },
        [mutate, onContinue]
    );

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-48px)] py-20 px-3 md:p-20 relative z-10">
            <div className="flex flex-col items-center justify-center md:w-[421px]">
                <img src={LOGO} alt="logo" className="mb-2" />
                <h3 className="text-[22px] text-black leading-[124%] tracking-[0.25px] font-medium mb-2">
                    Choose Your Profile Type
                </h3>
                <h6 className="text-sm text-[#00000099] tracking-[0.17px] leading-[143%] mb-6 md:max-w-[410px] text-center">
                    Select the option that best describes you so we can
                    personalise your experience.
                </h6>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-6 w-full"
                >
                    <RadioCardGroup
                        name="profileType"
                        control={control}
                        options={
                            profileType > DEFAULT_PROFILE_TYPE &&
                            selectedProfileTypeOption
                                ? [selectedProfileTypeOption]
                                : profilesOptions
                        }
                        error={errors.profileType?.message}
                    />

                    {profileType > DEFAULT_PROFILE_TYPE && (
                        <div className="space-y-6">
                            <FloatingLabelInput
                                label={
                                    profileType === ProfileType.BRAND
                                        ? 'Brand Name'
                                        : 'Name'
                                }
                                type="text"
                                {...register('brandName')}
                                error={errors.brandName?.message}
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
                                    />
                                )}
                            />
                            {industry === OTHERS_OPTION && (
                                <FloatingLabelInput
                                    label="Custom Industry"
                                    type="text"
                                    {...register('custom_industry')}
                                    error={errors.custom_industry?.message}
                                />
                            )}

                            <Controller
                                name="timeZone"
                                control={control}
                                render={({ field }) => (
                                    <FloatingLabelSelect
                                        name="timeZone"
                                        label="Timezone"
                                        error={errors.timeZone?.message}
                                        options={timeZoneOptions}
                                        value={field.value}
                                        onChange={field.onChange}
                                        searchable
                                    />
                                )}
                            />

                            <Controller
                                name="goals"
                                control={control}
                                render={({ field }) => (
                                    <FloatingLabelSelect
                                        name="goal"
                                        label="Goal"
                                        error={errors.goals?.message}
                                        options={goalsOptions}
                                        value={field.value || []}
                                        onChange={field.onChange}
                                        multiple={true}
                                    />
                                )}
                            />
                            {goal?.includes(OTHERS_OPTION) && (
                                <FloatingLabelInput
                                    label="Other Goal"
                                    type="text"
                                    {...register('custom_goal')}
                                    error={errors.custom_goal?.message}
                                />
                            )}

                            <Controller
                                name="description"
                                control={control}
                                render={({ field }) => (
                                    <FloatingLabelTextarea
                                        name="description"
                                        label="Tell us more about your goals"
                                        error={errors.description?.message}
                                        value={field.value}
                                        onChange={field.onChange}
                                    />
                                )}
                            />
                        </div>
                    )}

                    <div className="flex justify-end items-center gap-4">
                        <CustomButton
                            variant="outlineNoBorder"
                            onClick={handleBack}
                            className="text-sm font-medium text-gray-700"
                        >
                            {profileType > DEFAULT_PROFILE_TYPE
                                ? 'Change Profile'
                                : 'Back'}
                        </CustomButton>
                        <CustomButton
                            disabled={!isValid || isPending}
                            variant="primary"
                            type="submit"
                            className="text-sm font-medium text-gray-700"
                            isSubmitting={isPending}
                        >
                            Continue
                        </CustomButton>
                    </div>
                </form>
            </div>
        </div>
    );
};
