import { useMutation } from "@tanstack/react-query";

import { AxiosError } from "axios";

import { baseAPIService } from "../../../../services/base-api.service";
import { BillingPayload, BillingResponse } from "../signup.types";
import { ApiEndpoints, ErrorContract } from "../../../../shared";

const processBilling = async (userData: BillingPayload): Promise<BillingResponse> => {
  const { data } = await baseAPIService.post<
    BillingResponse,
    BillingPayload
  >(ApiEndpoints.PROCESS_BILLING, userData);
  return data;
};

export const useProcessBilling = () => {
  return useMutation<BillingResponse, AxiosError<ErrorContract>, BillingPayload>({
    mutationFn: processBilling,
  });
};
