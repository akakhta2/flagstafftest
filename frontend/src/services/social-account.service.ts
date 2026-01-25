import { ConnectedSocialAccount } from "../shared";

let selectedAccount: ConnectedSocialAccount | null = null;

export const SocialAccountService = {
  setSelectedAccount: (account: ConnectedSocialAccount | null) => {
    selectedAccount = account;
  },

  getSelectedAccount: () => selectedAccount,

  clearSelectedAccount: () => {
    selectedAccount = null;
  },
};