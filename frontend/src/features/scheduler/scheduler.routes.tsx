import { lazy } from 'react';

import { PagesRoutes } from '../../routes';

const Scheduler = lazy(() => import('./scheduler'));

export const schedulerRoutes = [
    {
        path: PagesRoutes.SCHEDULER,
        handle: { breadcrumb: 'Scheduler' },
        children: [
            {
                index: true,
                element: <Scheduler />,
            },
        ],
    },
];
