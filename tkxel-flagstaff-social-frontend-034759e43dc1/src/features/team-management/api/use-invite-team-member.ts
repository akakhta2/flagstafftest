import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { InviteTeamMemberPayload, InviteTeamMemberResponse } from "../team-management.types";
import { baseAPIService } from "../../../services/base-api.service";
import { ApiEndpoints, ErrorContract } from "../../../shared";


const inviteTeamMember = async (userData: InviteTeamMemberPayload): Promise<InviteTeamMemberResponse> => {
    const { data } = await baseAPIService.post<
        InviteTeamMemberResponse,
        InviteTeamMemberPayload
    >(ApiEndpoints.INVITE_TEAM_MEMBER, userData);
    return data;
};

export const useInviteTeamMember = () => {
    return useMutation<InviteTeamMemberResponse, AxiosError<ErrorContract>, InviteTeamMemberPayload>({
        mutationFn: inviteTeamMember,
    });
};
