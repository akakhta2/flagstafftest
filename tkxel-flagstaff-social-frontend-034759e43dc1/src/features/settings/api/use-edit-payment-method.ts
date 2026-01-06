import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import {
    EditPaymentMethodPayload,
    EditPaymentMethodResponse,
} from '../settings.types';

const editPaymentMethod = async (
    userData: EditPaymentMethodPayload
): Promise<EditPaymentMethodResponse> => {
    const { data } = await baseAPIService.post<
        EditPaymentMethodResponse,
        EditPaymentMethodPayload
    >(ApiEndpoints.UPDATE_CARD_INFO, userData);
    return data;
};

export const useEditPaymentMethod = () => {
    return useMutation<
        EditPaymentMethodResponse,
        AxiosError<ErrorContract>,
        EditPaymentMethodPayload
    >({
        mutationFn: editPaymentMethod,
    });
};
