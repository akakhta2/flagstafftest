import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { baseAPIService } from '../../services/base-api.service';
import { ApiEndpoints, ErrorContract } from '..';

export interface InviteTeamMemberPayload {
    email: string;
    role: string;
    brand_id: number;
}

export interface InviteTeamMemberResponse {
    detail: string;
}

const inviteTeamMember = async (
    userData: InviteTeamMemberPayload
): Promise<InviteTeamMemberResponse> => {
    const { data } = await baseAPIService.post<
        InviteTeamMemberResponse,
        InviteTeamMemberPayload
    >(ApiEndpoints.INVITE_TEAM_MEMBER, userData);
    return data;
};

export const useInviteTeamMember = () => {
    return useMutation<
        InviteTeamMemberResponse,
        AxiosError<ErrorContract>,
        InviteTeamMemberPayload
    >({
        mutationFn: inviteTeamMember,
    });
};
