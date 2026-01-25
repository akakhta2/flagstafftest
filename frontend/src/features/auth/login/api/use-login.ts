import { useMutation } from "@tanstack/react-query";

import { AxiosError } from "axios";

import { baseAPIService } from "../../../../services/base-api.service";
import { ApiEndpoints, ErrorContract } from "../../../../shared";
import { LoginPayload } from "../login.types";
import { AuthResponse } from "../../auth.types";

const login = async (payload: LoginPayload): Promise<AuthResponse> => {
    const { data } = await baseAPIService.post<
        AuthResponse,
        LoginPayload
    >(ApiEndpoints.LOGIN, payload);
    return data;
};

export const useLogin = () => {
    return useMutation<AuthResponse, AxiosError<ErrorContract>, LoginPayload>({
        mutationFn: login,
    });
};
