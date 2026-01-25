import React from 'react';

import { Navigate, useLocation } from 'react-router-dom';

import { restoreAccessToken } from '../lib';
import { PagesRoutes } from './pages-routes';

type NoAuthGuardProps = React.PropsWithChildren<{}>;

function NoAuthGuard({ children }: Readonly<NoAuthGuardProps>) {
    const location = useLocation();
    const isAuthenticated = restoreAccessToken();
    if (isAuthenticated) {
        if (location.pathname === `/auth/${PagesRoutes.SIGNUP}`) {
            return <>{children}</>;
        }
        return <Navigate to={PagesRoutes.HOME} />;
    }

    return <>{children}</>;
}

export default NoAuthGuard;
