import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { restoreAccessToken } from '../lib';

export type ProtectedRouteGuardProps = {
  authorities?: Array<string>;
  roles?: string;
  children: ReactNode;
  protectedFailUrl?: string;
  loggedFailUrl?: string;
  protectedFailComponent?: ReactNode;
};
export const ProtectedRouteGuard: React.FC<ProtectedRouteGuardProps> = (
  props
) => {
  const {
    protectedFailUrl = '/access-denied',
    roles,
    authorities = [],
    children,
    protectedFailComponent,
  } = props;
  const userRoles = restoreAccessToken();
  if (!userRoles.includes(roles)) {
    if (protectedFailComponent) {
      return <>{protectedFailComponent}</>;
    }
    return <Navigate to={protectedFailUrl} />;
  }

  return <>{children}</>;
};
