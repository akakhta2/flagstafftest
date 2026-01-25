import { lazy } from 'react';
import { PagesRoutes } from '../../routes';
import AuthGuard from '../../routes/auth-guard';

const SocialAccounts = lazy(() => import('./social-accounts'));
const SocialAccountsCallback = lazy(() => import('./social-accounts-callback'));

export const socialAccountsRoutes = [
    {
        path: PagesRoutes.SOCIAL_ACCOUNTS,
        element: (
            <AuthGuard>
                <SocialAccounts />
            </AuthGuard>
        ),
    },
    {
        path: PagesRoutes.SOCIAL_ACCOUNTS_CALLBACK,
        element: <SocialAccountsCallback />,
    },
];
