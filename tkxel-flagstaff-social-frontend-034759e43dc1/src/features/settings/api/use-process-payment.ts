import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { ApiEndpoints, ErrorContract } from '../../../shared';
import {
    UpgradePaymentPayload,
    UpgradePaymentResponse,
} from '../settings.types';
import { baseAPIService } from '../../../services/base-api.service';

const processPayment = async (
    userData: UpgradePaymentPayload
): Promise<UpgradePaymentResponse> => {
    const { data } = await baseAPIService.post<
        UpgradePaymentResponse,
        UpgradePaymentPayload
    >(ApiEndpoints.UPGRADE_PAYMENT, userData);
    return data;
};

export const useProcessPayment = () => {
    return useMutation<
        UpgradePaymentResponse,
        AxiosError<ErrorContract>,
        UpgradePaymentPayload
    >({
        mutationFn: processPayment,
    });
};
