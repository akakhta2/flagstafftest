import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import { useCreatePost } from '../providers/post-builder-context';
import {
    CreateTwitterPostPayload,
    UpdatePromptResponse,
} from '../post-builder.types';

const createDraft = async (
    sessionId: number,
    versionId: number,
    payload: CreateTwitterPostPayload
): Promise<UpdatePromptResponse> => {
    if (!versionId) {
        throw new Error('Version Id is missing when draft twitter post.');
    }

    if (!sessionId) {
        throw new Error('Session Id is missing when draft twitter post.');
    }

    const { data } = await baseAPIService.post<
        UpdatePromptResponse,
        CreateTwitterPostPayload
    >(
        `${ApiEndpoints.PLAYGROUND}/${sessionId}/version/${versionId}/draft/`,
        payload
    );

    return data;
};

export const useCreateDraft = () => {
    const { selectedResponse, postSessionId } = useCreatePost();

    return useMutation<
        UpdatePromptResponse,
        AxiosError<ErrorContract>,
        CreateTwitterPostPayload
    >({
        mutationFn: (payload) =>
            createDraft(postSessionId, selectedResponse?.id, payload),
    });
};
