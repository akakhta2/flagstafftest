import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import {
    PreviewUpgradeSubscriptionPayload,
    PreviewUpgradeSubscriptionResponse,
} from '../settings.types';

const previewUpgradeSubscription = async (
    userData: PreviewUpgradeSubscriptionPayload
): Promise<PreviewUpgradeSubscriptionResponse> => {
    const { data } = await baseAPIService.post<
        PreviewUpgradeSubscriptionResponse,
        PreviewUpgradeSubscriptionPayload
    >(ApiEndpoints.PREVIEW_UPGRADE_SUBSCRIPTION, userData);
    return data;
};

export const usePreviewUpgradeSubscription = () => {
    return useMutation<
        PreviewUpgradeSubscriptionResponse,
        AxiosError<ErrorContract>,
        PreviewUpgradeSubscriptionPayload
    >({
        mutationFn: previewUpgradeSubscription,
    });
};
