import { useMutation } from "@tanstack/react-query";

import { AxiosError } from "axios";

import { baseAPIService } from "../../../../services/base-api.service";
import { ApiEndpoints, ErrorContract } from "../../../../shared";
import { SetupNewPasswordPayload, SetupNewPasswordResponse } from "../forget-password.types";

const setupNewPassword = async (userData: SetupNewPasswordPayload): Promise<SetupNewPasswordResponse> => {
    const { data } = await baseAPIService.post<
        SetupNewPasswordResponse,
        SetupNewPasswordPayload
    >(ApiEndpoints.SETUP_NEW_PASSWORD, userData);
    return data;
};

export const useSetupNewPassword = () => {
    return useMutation<SetupNewPasswordResponse, AxiosError<ErrorContract>, SetupNewPasswordPayload>({
        mutationFn: setupNewPassword,
    });
};
