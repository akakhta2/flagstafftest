import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../shared';
import { CreatePostSessionResponse } from '../post-builder.types';

const createSession = async (): Promise<CreatePostSessionResponse> => {
    const { data } = await baseAPIService.post<CreatePostSessionResponse, {}>(
        `${ApiEndpoints.PLAYGROUND}/session/create/`,
        {}
    );
    return data;
};

export const useCreateSession = () => {
    return useMutation<
        CreatePostSessionResponse,
        AxiosError<ErrorContract>,
        {}
    >({
        mutationFn: createSession,
    });
};
