import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { ApiEndpoints, ErrorContract } from '../../../shared';
import { baseAPIService } from '../../../services/base-api.service';
import {
    TwitterCallbackPayload,
    TwitterCallbackResponse,
} from '../social-accounts.types';
import { twitterAuthVersion } from '../../../lib';

const twitterCallback = async (
    userData: TwitterCallbackPayload
): Promise<TwitterCallbackResponse> => {
    const { data } = await baseAPIService.post<
        TwitterCallbackResponse,
        TwitterCallbackPayload
    >(
        twitterAuthVersion() === '1.0.0'
            ? ApiEndpoints.TWITTER_CALLBACK_OAUTH1
            : ApiEndpoints.TWITTER_CALLBACK,
        userData
    );
    return data;
};

export const useTwitterCallback = () => {
    return useMutation<
        TwitterCallbackResponse,
        AxiosError<ErrorContract>,
        TwitterCallbackPayload
    >({
        mutationFn: twitterCallback,
    });
};
