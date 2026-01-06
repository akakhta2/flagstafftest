import { useMutation } from "@tanstack/react-query";

import { AxiosError } from "axios";

import { baseAPIService } from "../../../../services/base-api.service";
import { CreateTenantPayload, CreateTenantResponse } from "../signup.types";
import { ApiEndpoints, ErrorContract } from "../../../../shared";

const createTenant = async (userData: CreateTenantPayload): Promise<CreateTenantResponse> => {
    const { data } = await baseAPIService.post<
        CreateTenantResponse,
        CreateTenantPayload
    >(ApiEndpoints.CREATE_TENANT, userData);
    return data;
};

export const useCreateTenant = () => {
    return useMutation<CreateTenantResponse, AxiosError<ErrorContract>, CreateTenantPayload>({
        mutationFn: createTenant,
    });
};
