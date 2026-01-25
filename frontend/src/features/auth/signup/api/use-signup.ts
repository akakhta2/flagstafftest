import { useMutation } from "@tanstack/react-query";

import { AxiosError } from "axios";

import { baseAPIService } from "../../../../services/base-api.service";
import { SignupPayload } from "../signup.types";
import { ApiEndpoints, ErrorContract } from "../../../../shared";
import { AuthResponse } from './../../auth.types';

const signupUser = async (userData: SignupPayload): Promise<AuthResponse> => {
  const { data } = await baseAPIService.post<
    AuthResponse,
    SignupPayload
  >(ApiEndpoints.SIGNUP, userData);
  return data;
};

export const useSignup = () => {
  return useMutation<AuthResponse, AxiosError<ErrorContract>, SignupPayload>({
    mutationFn: signupUser,
  });
};
