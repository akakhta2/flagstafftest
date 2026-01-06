import { useEffect } from 'react';

import { useNavigate, useSearchParams } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

import { CustomButton, FloatingLabelInput } from '../../../ui';
import { PagesRoutes } from '../../../routes';
import { useSetupNewPassword } from './api';
import { SetupNewPasswordPayload } from './forget-password.types';
import toastHelper from '../../../lib/tostify.helper';

import LOGO from '../../../assets/images/svgs/logo.svg';

const schema = yup.object().shape({
    new_password1: yup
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
    new_password2: yup
        .string()
        .required('Please confirm your password.')
        .oneOf(
            [yup.ref('new_password1'), null],
            'Passwords do not match. Please re-enter your password.'
        ),
});

const SetupNewPassword = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const uid = searchParams.get('uid');
    const token = searchParams.get('token');
    const { mutate, isPending } = useSetupNewPassword();

    const {
        register,
        handleSubmit,
        watch,
        trigger,
        formState: { errors, isValid, touchedFields },
    } = useForm({
        resolver: yupResolver(schema),
        mode: 'onChange',
    });

    const password1 = watch('new_password1');

    const onSubmit = (data: {
        new_password1: string;
        new_password2: string;
    }) => {
        const payload: SetupNewPasswordPayload = {
            uid: uid,
            token: token,
            new_password1: data.new_password1,
            new_password2: data.new_password2,
        };
        mutate(payload, {
            onSuccess: () => {
                toastHelper.success(
                    'Your password has been successfully changed. Please login with your new password.'
                );
                navigate(`../../${PagesRoutes.LOGIN}`);
            },
            onError: (err) => {
                const detail =
                    err.response?.data?.detail ?? 'Confirm Password failed';
                toastHelper.error(detail);
            },
        });
    };

    useEffect(() => {
        if (touchedFields.new_password2) {
            trigger('new_password2');
        }
    }, [password1, touchedFields.new_password2, trigger]);

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-48px)] py-20 px-3 md:p-20 relative z-10">
            <div className="flex flex-col items-center justify-center md:w-[430px]">
                <img src={LOGO} alt="logo" className="mb-2" />
                <h3 className="text-[22px] text-black leading-[124%] tracking-[0.25px] font-medium mb-2">
                    Setup your password
                </h3>
                <h6 className="text-sm text-[#00000099] tracking-[0.17px] leading-[143%] mb-6  text-center">
                    Please setup your new password..
                </h6>
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-6 w-full"
                >
                    <FloatingLabelInput
                        label="Password"
                        type="password"
                        {...register('new_password1')}
                        error={errors.new_password1?.message}
                    />

                    <FloatingLabelInput
                        label="Confirm Password"
                        type="password"
                        {...register('new_password2')}
                        error={errors.new_password2?.message}
                    />

                    <div className="flex justify-end items-center gap-4 w-full">
                        <CustomButton
                            disabled={isPending || !isValid}
                            variant="primary"
                            type="submit"
                            className="text-sm font-medium text-gray-700  w-full"
                            isSubmitting={isPending}
                        >
                            Save & Continue
                        </CustomButton>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SetupNewPassword;
