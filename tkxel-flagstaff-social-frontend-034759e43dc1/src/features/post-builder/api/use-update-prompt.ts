import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import {
    UpdatePromptPayload,
    UpdatePromptResponse,
} from '../post-builder.types';
import { useCreatePost } from '../providers/post-builder-context';

const updatePrompt = async (
    sessionId: number,
    payload: UpdatePromptPayload
): Promise<UpdatePromptResponse> => {
    if (!payload?.versionId) {
        throw new Error('Version Id is missing when updating twitter post.');
    }

    if (!sessionId) {
        throw new Error('Session Id is missing when updating twitter post.');
    }

    const { data } = await baseAPIService.patch<
        UpdatePromptResponse,
        UpdatePromptPayload
    >(
        `${ApiEndpoints.PLAYGROUND}/${sessionId}/version/${payload?.versionId}/update/`,
        {
            content: payload.content,
        }
    );

    return data;
};

export const useUpdatePrompt = () => {
    const { postSessionId } = useCreatePost();

    return useMutation<
        UpdatePromptResponse,
        AxiosError<ErrorContract>,
        UpdatePromptPayload
    >({
        mutationFn: (payload) => updatePrompt(postSessionId, payload),
    });
};
