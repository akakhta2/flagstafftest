import type { AxiosInstance, AxiosResponse } from 'axios';
import { getAxiosInstance } from '../lib';

interface RequestConfig {
    headers?: Record<string, string>;
}

export class BaseAPIService {
    axiosInstance: AxiosInstance;

    constructor() {
        this.axiosInstance = getAxiosInstance();
    }

    get = async <T = unknown>(
        url: string,
        params?: Record<string, string | number | boolean | undefined>
    ): Promise<AxiosResponse<T>> => {
        return this.axiosInstance.get<T>(url, { params });
    };

    post = async <T = unknown, B = unknown>(
        url: string,
        data: B,
        config?: RequestConfig
    ): Promise<AxiosResponse<T>> => {
        return this.axiosInstance.post<T>(url, data, config);
    };

    put = async <T = unknown, B = unknown>(
        url: string,
        data: B,
        config?: RequestConfig
    ): Promise<AxiosResponse<T>> => {
        return this.axiosInstance.put<T>(url, data, config);
    };

    delete = async <T = unknown>(url: string): Promise<AxiosResponse<T>> => {
        return this.axiosInstance.delete<T>(url);
    };

    patch = async <T = unknown, B = unknown>(
        url: string,
        data: B,
        config?: RequestConfig
    ): Promise<AxiosResponse<T>> => {
        return this.axiosInstance.patch<T>(url, data, config);
    };

    getBlob = async (
        url: string,
        params?: Record<string, string | number | boolean | undefined>
    ): Promise<AxiosResponse<Blob>> => {
        return this.axiosInstance.get<Blob>(url, {
            params,
            responseType: 'blob',
        });
    };
}

export const baseAPIService = new BaseAPIService();
