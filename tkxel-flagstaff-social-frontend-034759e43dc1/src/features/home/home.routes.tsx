import { lazy } from "react";
import { PagesRoutes } from "../../routes";

const Home = lazy(() => import('./home'));

export const homeRoutes = [
    {
        path: PagesRoutes.HOME,
        element: <Home />,
    },
];
