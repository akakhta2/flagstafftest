import { lazy } from 'react';
import { OnboardingLayout } from '../../../layouts';
import { Outlet } from 'react-router-dom';
import { PagesRoutes } from '../../../routes';

const ResetEmail = lazy(() => import('./reset-email'));
const VerifyEmail = lazy(() => import('./verify-email'));
const SetupNewPassword = lazy(() => import('./setup-new-password'));

export const forgetPasswordRoutes = [
    {
        path: PagesRoutes.FORGET_PASSWORD,
        element: (
            <OnboardingLayout>
                <Outlet />
            </OnboardingLayout>
        ),
        children: [
            {
                path: '',
                element: <ResetEmail />,
            },
            {
                path: PagesRoutes.VERIFY_EMAIL,
                element: <VerifyEmail />,
            },
            {
                path: PagesRoutes.SETUP_NEW_PASSWORD,
                element: <SetupNewPassword />,
            },
        ],
    },
];
