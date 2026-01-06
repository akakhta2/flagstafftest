import { lazy } from 'react';

import { PagesRoutes } from '../../routes';

const Settings = lazy(() => import('./settings'));
const AccountManagement = lazy(() => import('./account-management'));
const EditPaymentMethod = lazy(() => import('./edit-payment-method'));

export const settingsRoutes = [
    {
        path: PagesRoutes.SETTINGS,
        handle: { breadcrumb: 'Settings' },
        children: [
            {
                index: true,
                element: <Settings />,
            },
            {
                path: PagesRoutes.ACCOUNT_MANAGEMENT,
                element: <AccountManagement />,
                handle: { breadcrumb: 'Account management' },
            },
            {
                path: PagesRoutes.EDIT_PAYMENT_DETAIL,
                element: <EditPaymentMethod />,
                handle: { breadcrumb: 'Payment details' },
            },
        ],
    },
];
