import axios, {
    AxiosRequestConfig,
    AxiosInstance,
    AxiosResponse,
    AxiosError,
} from 'axios';

import { PagesRoutes } from '../routes';
import { storageUtils } from './storage.utils';

const requestHandler = (request: any) => {
    const token = storageUtils.getItem('token') as string;

    if (token && !request.headers['Authorization']) {
        request.headers['Authorization'] = `Bearer ${token}`;
    }
    request.headers['ngrok-skip-browser-warning'] = 'true';
    return request;
};

const successResponseHandler = (response: AxiosResponse) => {
    return response;
};

const errorResponseHandler = async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & {
        _retry?: boolean;
    };

    if (!error.response) {
        return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
        if (window.location.pathname !== PagesRoutes.LOGIN) {
            localStorage.removeItem('token');
        }
        return Promise.reject(error);
    }

    return Promise.reject(error);
};

export const getAxiosInstance = (
    config: AxiosRequestConfig = {}
): AxiosInstance => {
    const instance = axios.create({
        baseURL: import.meta.env.VITE_API_BASE_URL,
        ...config,
        headers: {
            'Content-Type': 'application/json',
        },
    });

    instance.interceptors.request.use(requestHandler);
    instance.interceptors.response.use(
        successResponseHandler,
        errorResponseHandler
    );

    return instance;
};
