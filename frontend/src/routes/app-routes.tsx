import { Navigate, Outlet } from 'react-router-dom';

import NoAuthGuard from './no-auth-guard';
import AuthGuard from './auth-guard';
import { DashboardLayout } from '../layouts';
import { AccessDenied } from '../ui';
import {
    authRoutes,
    postsRoutes,
    settingsRoutes,
    socialAccountsRoutes,
    teamManagementRoutes,
    campaignsRoutes,
    homeRoutes,
    schedulerRoutes,
    staticSiteRoutes,
    brandsRoutes,
} from '../features';
import { PagesRoutes } from '.';

export const appRoutes = [
    {
        path: '/',
        element: <Navigate to={PagesRoutes.STATIC_SITE} replace />,
    },
    {
        path: '/auth/*',
        element: (
            <NoAuthGuard>
                <Outlet />
            </NoAuthGuard>
        ),
        children: [...authRoutes],
    },
    ...staticSiteRoutes,
    ...socialAccountsRoutes,
    {
        path: '',
        element: (
            <AuthGuard>
                <DashboardLayout>
                    <Outlet />
                </DashboardLayout>
            </AuthGuard>
        ),
        handle: { breadcrumb: 'Home' },
        children: [
            ...homeRoutes,
            ...teamManagementRoutes,
            ...postsRoutes,
            ...settingsRoutes,
            ...campaignsRoutes,
            ...schedulerRoutes,
            ...brandsRoutes,
            { path: 'access-denied', element: <AccessDenied /> },
        ],
    },
    {
        path: '*',
        element: <Navigate to={PagesRoutes.STATIC_SITE} replace />,
    },
];
