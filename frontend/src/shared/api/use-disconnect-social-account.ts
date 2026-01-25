import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '..';

interface DisconnectSocialAccountResponse {
    message: string;
}

interface DisconnectSocialAccountPayload {
    account_id: number;
}

const disconnectSocialAccount = async (
    payload: DisconnectSocialAccountPayload
): Promise<DisconnectSocialAccountResponse> => {
    const { data } =
        await baseAPIService.delete<DisconnectSocialAccountResponse>(
            `${ApiEndpoints.DISCONNECT_SOCIAL_ACCOUNT}/${payload.account_id}/`
        );

    return data;
};

export const useDisconnectSocialAccount = () => {
    return useMutation<
        DisconnectSocialAccountResponse,
        AxiosError<ErrorContract>,
        DisconnectSocialAccountPayload
    >({
        mutationFn: (payload) => disconnectSocialAccount(payload),
    });
};
