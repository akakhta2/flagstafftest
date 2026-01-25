import { useMutation } from '@tanstack/react-query';

import { AxiosError } from 'axios';

import { baseAPIService } from '../../../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '../../../../shared';
import { BrandDetails, CreateBrandResponse } from '../add-brand.types';

const createBrand = async (
    payload: BrandDetails
): Promise<CreateBrandResponse> => {
    const { data } = await baseAPIService.post<
        CreateBrandResponse,
        BrandDetails
    >(ApiEndpoints.ADD_BRAND, payload);
    return data;
};

export const useCreateBrand = () => {
    return useMutation<
        CreateBrandResponse,
        AxiosError<ErrorContract>,
        BrandDetails
    >({
        mutationFn: createBrand,
    });
};
