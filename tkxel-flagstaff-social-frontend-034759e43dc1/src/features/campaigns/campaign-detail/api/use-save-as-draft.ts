import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../../shared';
import { SaveAsDraftResponse } from '../campaign-detail.types';

const saveAsDraft = async (id: number): Promise<SaveAsDraftResponse> => {
    const { data } = await baseAPIService.post<SaveAsDraftResponse, {}>(
        `${ApiEndpoints.SAVE_AS_DRAFT}/${id}/`,
        {}
    );

    return data;
};

export const useSaveAsDraft = (id: number) => {
    return useMutation<SaveAsDraftResponse, AxiosError<ErrorContract>, {}>({
        mutationFn: () => saveAsDraft(id),
    });
};
