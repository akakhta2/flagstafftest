import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { ApiEndpoints, ErrorContract } from '..';
import { baseAPIService } from '../../services/base-api.service';

export interface PuchaseBundlesResponse {
    status: string;
    amount_paid: number;
    credits_added: string;
    client_secret: string;
    total_ai_content_credit: number;
}

export interface PurchaseBundlesPayload {
    bundle_size: string;
    payment_method_id: string;
}

const purchaseBundle = async (
    userData: PurchaseBundlesPayload
): Promise<PuchaseBundlesResponse> => {
    const { data } = await baseAPIService.post<
        PuchaseBundlesResponse,
        PurchaseBundlesPayload
    >(ApiEndpoints.PURCHASE_BUNDLE, userData);
    return data;
};

export const usePurchaseBundle = () => {
    return useMutation<
        PuchaseBundlesResponse,
        AxiosError<ErrorContract>,
        PurchaseBundlesPayload
    >({
        mutationFn: purchaseBundle,
    });
};
