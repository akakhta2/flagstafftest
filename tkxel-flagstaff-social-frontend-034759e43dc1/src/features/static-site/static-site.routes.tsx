import { lazy } from 'react';

import { Navigate, Outlet } from 'react-router-dom';

import { PagesRoutes } from '../../routes';
import { StaticSiteLayout } from '../../layouts';

const Home = lazy(() => import('./landing'));
const Solutions = lazy(() => import('./solutions'));
const Pricing = lazy(() => import('./pricing-page'));
const Faq = lazy(() => import('./faq'));
const Careers = lazy(() => import('./careers'));
const Contact = lazy(() => import('./contact'));

export const staticSiteRoutes = [
    {
        path: PagesRoutes.STATIC_SITE,
        element: (
            <StaticSiteLayout>
                <Outlet />
            </StaticSiteLayout>
        ),
        children: [
            {
                path: '',
                element: <Navigate to={PagesRoutes.STATIC_SITE_HOME} replace />,
            },
            {
                path: PagesRoutes.STATIC_SITE_HOME,
                element: <Home />,
            },
            {
                path: PagesRoutes.STATIC_SITE_SOLUTIONS,
                element: <Solutions />,
            },
            {
                path: PagesRoutes.STATIC_SITE_PRICING,
                element: <Pricing />,
            },
            {
                path: PagesRoutes.STATIC_SITE_FAQ,
                element: <Faq />,
            },
            {
                path: PagesRoutes.STATIC_SITE_CAREERS,
                element: <Careers />,
            },
            {
                path: PagesRoutes.STATIC_SITE_CONTACT,
                element: <Contact />,
            },
        ],
    },
];
