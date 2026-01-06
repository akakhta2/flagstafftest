import { useMutation } from "@tanstack/react-query";

import { AxiosError } from "axios";

import { baseAPIService } from "../../../../services/base-api.service";
import { AcceptInvitationPayload, AcceptInvitationResponse } from "../signup.types";
import { ApiEndpoints, ErrorContract } from "../../../../shared";

const acceptInvitation = async (userData: AcceptInvitationPayload): Promise<AcceptInvitationResponse> => {
  const { data } = await baseAPIService.post<
    AcceptInvitationResponse,
    AcceptInvitationPayload
  >(ApiEndpoints.ACCEPT_INVITATION, userData);
  return data;
};

export const useAcceptInvitation = () => {
  return useMutation<AcceptInvitationResponse, AxiosError<ErrorContract>, AcceptInvitationPayload>({
    mutationFn: acceptInvitation,
  });
};
