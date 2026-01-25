import { StrictMode } from 'react';

import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { QueryProvider, StorageProvider } from './shared';
import { appRoutes } from './routes';

import './assets/styles/global.scss';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string;
const stripePromise = loadStripe(
    import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string
);
export const router = createBrowserRouter(appRoutes);

export default function App() {
    return (
        <StrictMode>
            <GoogleOAuthProvider clientId={clientId}>
                <QueryProvider>
                    <StorageProvider>
                        <Elements stripe={stripePromise}>
                            <RouterProvider router={router} />
                        </Elements>
                    </StorageProvider>
                    <ToastContainer />
                </QueryProvider>
            </GoogleOAuthProvider>
        </StrictMode>
    );
}
