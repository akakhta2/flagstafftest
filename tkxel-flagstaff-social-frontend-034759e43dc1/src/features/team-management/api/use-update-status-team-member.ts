import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { baseAPIService } from "../../../services/base-api.service";
import { ApiEndpoints, ErrorContract, SuccessResponse } from "../../../shared";
import { UpdateStatusTeamMemberPayload } from "../team-management.types";


const updateStatusTeamMember = async (params: UpdateStatusTeamMemberPayload): Promise<SuccessResponse> => {
    const { id, action } = params;
    const { data } = await baseAPIService.post<
        SuccessResponse
    >(`${ApiEndpoints.UPDATE_STATUS_TEAM_MEMBER}${id}?action=${action}`, {});
    return data;
};

export const useUpdateStatusTeamMember = () => {
    return useMutation<SuccessResponse, AxiosError<ErrorContract>, UpdateStatusTeamMemberPayload>({
        mutationFn: updateStatusTeamMember,
    });
};
