import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { InviteTeamMemberPayload, EditProfileResponse } from "../team-management.types";
import { baseAPIService } from "../../../services/base-api.service";
import { ApiEndpoints, ErrorContract } from "../../../shared";


const editProfile = async (userData: InviteTeamMemberPayload): Promise<EditProfileResponse> => {
    const { data } = await baseAPIService.post<
        EditProfileResponse,
        InviteTeamMemberPayload
    >(ApiEndpoints.EDIT_PROFILE, userData);
    return data;
};

export const useEditProfile = () => {
    return useMutation<EditProfileResponse, AxiosError<ErrorContract>, InviteTeamMemberPayload>({
        mutationFn: editProfile,
    });
};
