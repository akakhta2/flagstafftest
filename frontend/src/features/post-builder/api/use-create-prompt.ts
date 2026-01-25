import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import { useCreatePost } from '../providers/post-builder-context';
import {
    CreatePromptPayload,
    CreatePromptResponse,
} from '../post-builder.types';

const createPrompt = async (
    sessionId: number,
    payload: CreatePromptPayload
): Promise<CreatePromptResponse> => {
    if (!sessionId) {
        throw new Error('Session ID is missing when creating prompt.');
    }

    const { data } = await baseAPIService.post<
        CreatePromptResponse,
        CreatePromptPayload
    >(`${ApiEndpoints.PLAYGROUND}/session/${sessionId}/prompt/`, payload);

    return data;
};

// Hook wrapper
export const useCreatePrompt = () => {
    const { postSessionId } = useCreatePost();

    return useMutation<
        CreatePromptResponse,
        AxiosError<ErrorContract>,
        CreatePromptPayload
    >({
        mutationFn: (payload) => createPrompt(postSessionId, payload),
    });
};
