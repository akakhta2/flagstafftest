import { lazy } from 'react';

import { PagesRoutes } from '../../routes';

const Campaigns = lazy(() => import('./dashboard/campaigns-dashboard'));
const CreateCampaign = lazy(() => import('./create-campaign/create-campaign'));
const CampaignDetail = lazy(() => import('./campaign-detail/campaign-detail'));

export const campaignsRoutes = [
    {
        path: PagesRoutes.CAMPAIGNS,
        handle: { breadcrumb: 'Campaigns' },
        children: [
            {
                index: true,
                element: <Campaigns />,
            },
            {
                path: PagesRoutes.CREATE_CAMPAIGN,
                element: <CreateCampaign />,
                handle: { breadcrumb: 'Create Campaign' },
            },
            {
                path: `${PagesRoutes.CAMPAIGN_DETAIL}/:id`,
                element: <CampaignDetail />,
                handle: {
                    breadcrumb: (_match: any, location: Location) => {
                        const params = new URLSearchParams(location.search);
                        return params.get('name') || 'Detail';
                    },
                },
            },
        ],
    },
];
