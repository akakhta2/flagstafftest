import { useEffect } from 'react';

import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import { Checkbox, CustomButton, FloatingLabelInput } from '../../../../ui';
import { SignupData, SignupPayload, StepsData } from '../signup.types';
import { useSignup } from '../api';
import { StorageKeys, useStorage } from '../../../../shared';
import { PagesRoutes } from '../../../../routes';
import { useGsuiteLogin } from '../../api';
import toastHelper from '../../../../lib/tostify.helper';

import Google from '../../../../assets/images/svgs/google.svg';
import LOGO from '../../../../assets/images/svgs/logo.svg';

const schema = yup.object().shape({
    name: yup
        .string()
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        ),
    email: yup
        .string()
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        )
        .matches(
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
            'Please enter a valid email address.'
        ),
    password1: yup
        .string()
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        )
        .min(8, 'Password must be at least 8 characters')
        .max(15, 'Password must not exceed 15 characters')
        .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
        .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .matches(
            /[!@#$%^&*(),.?":{}|<>]/,
            'Password must contain at least one special character'
        )
        .matches(/^\S*$/, 'Password cannot contain spaces'),
    password2: yup
        .string()
        .required('Please confirm your password.')
        .oneOf(
            [yup.ref('password1'), null],
            'Passwords do not match. Please re-enter your password.'
        ),
    isTermsAccepted: yup
        .boolean()
        .required('You must accept the terms and conditions'),
});

interface SignupFormProps {
    defaultValues: SignupData;
    onContinue: (data: SignupData) => void;
    onBack?: () => void;
    stepsData: StepsData;
}

export const SignupForm = ({
    defaultValues,
    onContinue,
}: Readonly<SignupFormProps>) => {
    const navigate = useNavigate();
    const { setMultipleItems } = useStorage();
    const { mutate, isPending } = useSignup();

    const {
        register,
        handleSubmit,
        control,
        setValue,
        watch,
        trigger,
        formState: { errors, isValid, touchedFields },
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues,
        mode: 'onChange',
    });

    const password1 = watch('password1');

    const isTermsChecked = useWatch({
        control,
        name: 'isTermsAccepted',
    });

    const onSubmit = (data: SignupData) => {
        const payload: SignupPayload = {
            name: data.name,
            email: data.email,
            password1: data.password1,
            password2: data.password2,
        };
        mutate(payload, {
            onSuccess: (respose) => {
                setMultipleItems({
                    [StorageKeys.TOKEN]: respose.access,
                    [StorageKeys.REFRESH_TOKEN]: respose.refresh,
                    [StorageKeys.USER_DETAIL]: {
                        name: payload.name,
                        email: payload.email,
                    },
                });
                onContinue(data);
            },
            onError: (err) => {
                const detail = err.response?.data?.detail ?? 'Signup failed';
                toastHelper.error(detail);
            },
        });
    };

    const { login: gsuiteLogin, isLoading } = useGsuiteLogin({
        onSuccess: (user) => {
            setValue('name', user.name);
            setValue('email', user.email);
            const signupData: SignupData = {
                name: user.name,
                email: user.email,
                password1: '',
                password2: '',
                isTermsAccepted: false,
            };
            onContinue(signupData);
        },
    });

    const navigateToLogin = () => {
        navigate(`../${PagesRoutes.LOGIN}`);
    };

    useEffect(() => {
        if (touchedFields.password2) {
            trigger('password2');
        }
    }, [password1, touchedFields.password2, trigger]);

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-48px)] px-3 py-20 md:p-20 relative z-10">
            <div className="flex flex-col items-center justify-center md:min-w-[425px]">
                <img src={LOGO} alt="logo" className="mb-2" />
                <h3 className="text-[22px] text-black leading-[124%] tracking-[0.25px] font-medium mb-8">
                    Signup with Flagstaff Social
                </h3>
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-4 w-full mx-auto"
                >
                    <FloatingLabelInput
                        label="Name"
                        type="text"
                        {...register('name')}
                        error={errors.name?.message}
                    />
                    <FloatingLabelInput
                        label="Email"
                        type="email"
                        {...register('email')}
                        error={errors.email?.message}
                    />
                    <FloatingLabelInput
                        label="Password"
                        type="password"
                        {...register('password1')}
                        error={errors.password1?.message}
                    />
                    <FloatingLabelInput
                        label="Confirm Password"
                        type="password"
                        {...register('password2')}
                        error={errors.password2?.message}
                    />
                    <CustomButton
                        disabled={
                            !isValid ||
                            !isTermsChecked ||
                            isPending ||
                            isLoading
                        }
                        isSubmitting={isPending || isLoading}
                        type="submit"
                        variant="primary"
                        className="w-full"
                    >
                        Sign up
                    </CustomButton>
                    <Checkbox
                        className="pt-2"
                        name="isTermsAccepted"
                        register={register('isTermsAccepted')}
                    >
                        <p className="text-sm text-[#000000DE]">
                            Accept{' '}
                            <span className="font-bold underline">
                                Terms and Conditions
                            </span>
                        </p>
                    </Checkbox>
                </form>
                <div
                    className="relative w-full my-8 border-b-2 border-[#E4E4E7] 
    before:content-['or'] before:absolute before:left-1/2 before:top-1/2 
    before:-translate-x-1/2 before:-translate-y-1/2 
    before:bg-[#F4F4F4] before:px-2 before:text-[#71717A] before:text-sm"
                ></div>
                <button
                    className="w-full py-3 rounded-lg bg-[#FAFAFA] border border-solid border-[#E3E8EF] mb-4"
                    type="button"
                    disabled={isLoading || isPending}
                    onClick={() => gsuiteLogin()}
                >
                    <img
                        src={Google}
                        alt="google"
                        className="inline-block align-middle mr-2"
                    />
                    <span className=" text-sm leading-6 text-[#000000DE]">
                        Sign up with Google
                    </span>
                </button>
                <h6 className="text-base font-medium text-[#000000DE] tracking-[0.15px]">
                    Already have an account?{' '}
                    <button onClick={navigateToLogin}>
                        <span className="underline">Sign in</span>
                    </button>
                </h6>
            </div>
        </div>
    );
};
