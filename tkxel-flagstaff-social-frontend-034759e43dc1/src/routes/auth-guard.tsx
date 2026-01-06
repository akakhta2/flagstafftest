import React from "react";
import { Navigate } from "react-router-dom";
import { restoreAccessToken } from "../lib";
import { PagesRoutes } from "./pages-routes";

type AuthGuardProps = React.PropsWithChildren<{}>;

function AuthGuard({ children }: Readonly<AuthGuardProps>) {

  const isAuthenticated = restoreAccessToken();

  if (!isAuthenticated) {
    return <Navigate to={PagesRoutes.AUTH_LOGIN} />;
  }

  return <>{children}</>;
}

export default AuthGuard;
