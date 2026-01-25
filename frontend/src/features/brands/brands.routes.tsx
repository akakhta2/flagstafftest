import { lazy } from 'react';

import { PagesRoutes } from '../../routes';

const BrandsDashboard = lazy(
    () => import('./brands-dashboard/brands-dashboard')
);
const AddBrand = lazy(() => import('./add-brand/add-brand'));
const BrandDetail = lazy(() => import('./brand-detail/brand-detail'));

export const brandsRoutes = [
    {
        path: PagesRoutes.BRANDS,
        handle: { breadcrumb: 'Brands' },
        children: [
            {
                index: true,
                element: <BrandsDashboard />,
            },
            {
                path: PagesRoutes.ADD_BRAND,
                element: <AddBrand />,
                handle: { breadcrumb: 'Add Brand' },
            },
            {
                path: ':id',
                element: <BrandDetail />,
                handle: { breadcrumb: 'Brand Detail' },
            },
        ],
    },
];
