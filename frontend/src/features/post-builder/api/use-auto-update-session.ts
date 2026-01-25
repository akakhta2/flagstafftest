import { useEffect, useRef } from 'react';

import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import { useCreatePost } from '../providers/post-builder-context';
import { UpdatePostSessionPayload } from '../post-builder.types';

interface UpdateSessionResponse {
    message: string;
    session_id: number;
    account_id: number;
}

const autoUpdateSession = async ({
    sessionId,
    accountId,
    mediaFiles,
    deleteMediaIds = [],
}: UpdatePostSessionPayload): Promise<UpdateSessionResponse> => {
    const formData = new FormData();
    formData.append('account_id', String(accountId));

    if (Array.isArray(mediaFiles) && mediaFiles.length > 0) {
        for (const file of mediaFiles) {
            formData.append('media_files', file.file);
        }
    }

    if (Array.isArray(deleteMediaIds) && deleteMediaIds.length > 0) {
        for (const id of deleteMediaIds) {
            formData.append('delete_media_ids', id);
        }
    }

    const { data } = await baseAPIService.put<UpdateSessionResponse, FormData>(
        `${ApiEndpoints.PLAYGROUND}/session/${sessionId}/update/`,
        formData,
        {
            headers: { 'Content-Type': 'multipart/form-data' },
        }
    );

    return data;
};

export const useAutoUpdateSession = () => {
    const { postSessionId, selectedAccount, mediaFiles } = useCreatePost();

    // Keep last known account and media state
    const lastState = useRef<{
        accountId?: number;
        mediaIds?: string[];
    }>({});

    const mutation = useMutation<
        UpdateSessionResponse,
        AxiosError<ErrorContract>,
        UpdatePostSessionPayload
    >({
        mutationFn: autoUpdateSession,
    });

    useEffect(() => {
        if (!postSessionId || !selectedAccount?.id) return;

        const currentIds = Array.isArray(mediaFiles)
            ? mediaFiles.map((f) => f.id)
            : [];

        const accountChanged =
            selectedAccount.id !== lastState.current.accountId;
        const filesChanged =
            JSON.stringify(currentIds) !==
            JSON.stringify(lastState.current.mediaIds || []);

        if (!accountChanged && !filesChanged) return;

        const prevIds = lastState.current.mediaIds || [];
        const deletedIds = prevIds.filter((id) => !currentIds.includes(id));

        lastState.current = {
            accountId: selectedAccount.id,
            mediaIds: currentIds,
        };

        const timeout = setTimeout(() => {
            mutation.mutate({
                sessionId: postSessionId,
                accountId: selectedAccount.id,
                mediaFiles,
                deleteMediaIds: deletedIds,
            });
        }, 600);

        return () => clearTimeout(timeout);
    }, [postSessionId, selectedAccount?.id, mediaFiles, mutation]);

    return mutation;
};
