import { useMutation } from "@tanstack/react-query";

import { AxiosError } from "axios";

import { baseAPIService } from "../../../services/base-api.service";
import { ApiEndpoints, ErrorContract } from "../../../shared";
import { AuthResponse, GoogleAuthPayload } from "../auth.types";

const googleAuth = async (userData: GoogleAuthPayload): Promise<AuthResponse> => {
    const { data } = await baseAPIService.post<
        AuthResponse,
        GoogleAuthPayload
    >(ApiEndpoints.GOOGLE_AUTH, userData);
    return data;
};

export const useGoogleAuth = () => {
    return useMutation<AuthResponse, AxiosError<ErrorContract>, GoogleAuthPayload>({
        mutationFn: googleAuth,
    });
};
