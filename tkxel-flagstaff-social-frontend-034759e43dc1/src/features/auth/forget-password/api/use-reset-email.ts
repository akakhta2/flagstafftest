import { useMutation } from "@tanstack/react-query";

import { AxiosError } from "axios";

import { baseAPIService } from "../../../../services/base-api.service";
import { ApiEndpoints, ErrorContract } from "../../../../shared";
import { ResetEmailPayload, ResetEmailResponse } from "../forget-password.types";

const resetEmail = async (payload: ResetEmailPayload): Promise<ResetEmailResponse> => {
    const { data } = await baseAPIService.post<
        ResetEmailResponse,
        ResetEmailPayload
    >(ApiEndpoints.RESET_EMAIL, payload);
    return data;
};

export const useResetEmail = () => {
    return useMutation<ResetEmailResponse, AxiosError<ErrorContract>, ResetEmailPayload>({
        mutationFn: resetEmail,
    });
};
