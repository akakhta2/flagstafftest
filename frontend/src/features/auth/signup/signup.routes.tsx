import { lazy } from 'react';
import { PagesRoutes } from '../../../routes';

const Signup = lazy(() => import('./signup'));
const AcceptInvitation = lazy(() => import('./accept-invitation'));

export const signupRoutes = [
  {
    path: PagesRoutes.SIGNUP,
    element: <Signup />,
  },
  {
    path: PagesRoutes.ACCEPT_INVITATION,
    element: <AcceptInvitation />,
  },
];
