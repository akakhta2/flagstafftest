import { lazy } from "react";
import { Navigate } from "react-router-dom";
import { PagesRoutes } from "../../routes";
import { signupRoutes } from "./signup";
import { forgetPasswordRoutes } from "./forget-password";

const Login = lazy(() => import('./login'));

export const authRoutes = [
    {
        path: '',
        element: <Navigate to={PagesRoutes.LOGIN} />
    },
    {
        path: PagesRoutes.LOGIN,
        element: <Login />,
    },
    ...signupRoutes,
    ...forgetPasswordRoutes,
];
