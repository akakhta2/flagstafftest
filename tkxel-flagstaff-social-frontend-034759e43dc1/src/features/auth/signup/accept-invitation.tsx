import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import { PagesRoutes } from '../../../routes';
import { CustomButton, FloatingLabelInput } from '../../../ui';
import { useAcceptInvitation } from './api';
import {
    AcceptInvitationFormData,
    AcceptInvitationPayload,
} from './signup.types';
import toastHelper from '../../../lib/tostify.helper';

import LOGO from '../../../assets/images/svgs/logo.svg';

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
    password: yup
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
});

const AcceptInvitation = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { mutate, isPending } = useAcceptInvitation();
    const uid = searchParams.get('uid');
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
    } = useForm({
        defaultValues: {
            email: email ?? '',
        },
        resolver: yupResolver(schema),
        mode: 'onChange',
    });

    const onSubmit = (data: AcceptInvitationFormData) => {
        const payload: AcceptInvitationPayload = {
            name: data.name,
            email: data.email,
            password: data.password,
            uid: uid,
            token: token,
        };
        mutate(payload, {
            onSuccess: () => {
                toastHelper.success(
                    'Invitation accepted successfully! you can login with your new credentials.'
                );
                navigate(`../${PagesRoutes.LOGIN}`);
            },
            onError: (err) => {
                const detail =
                    err.response?.data?.detail ??
                    'Invitation Acceptance failed';
                toastHelper.error(detail);
            },
        });
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-48px)] px-3 py-20 md:p-20 relative z-10">
            <div className="flex flex-col items-center justify-center md:min-w-[425px]">
                <img src={LOGO} alt="logo" className="mb-2" />
                <h3 className="text-[22px] text-black leading-[124%] tracking-[0.25px] font-medium mb-8">
                    Accept Invitation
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
                        labelBackground="#FFFFFF"
                    />
                    <FloatingLabelInput
                        label="Email"
                        type="email"
                        {...register('email')}
                        error={errors.email?.message}
                        labelBackground="#FFFFFF"
                    />
                    <FloatingLabelInput
                        label="Password"
                        type="password"
                        {...register('password')}
                        error={errors.password?.message}
                        labelBackground="#FFFFFF"
                    />
                    <CustomButton
                        disabled={!isValid || isPending}
                        isSubmitting={isPending}
                        type="submit"
                        variant="primary"
                        className="w-full"
                    >
                        Accept Invitation
                    </CustomButton>
                </form>
            </div>
        </div>
    );
};

export default AcceptInvitation;
