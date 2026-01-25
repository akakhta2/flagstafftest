import { lazy } from 'react';

import { PagesRoutes } from '../../routes';

const TeamManagement = lazy(() => import('./team-management'));
const TeamMemberProfile = lazy(() => import('./team-member-profile'));

export const teamManagementRoutes = [
   {
    path: PagesRoutes.TEAM_MANAGEMENT,
    handle: { breadcrumb: 'Team Management' },
    children: [
      {
        index: true,
        element: <TeamManagement />,
      },
      {
        path: `${PagesRoutes.TEAM_MEMBER_PROFILE}/:id`,
        element: <TeamMemberProfile />,
        handle: { breadcrumb: 'User Profile' },
      },
    ],
  },
];
