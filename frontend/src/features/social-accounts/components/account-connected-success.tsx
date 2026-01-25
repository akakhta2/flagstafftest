import { useNavigate } from 'react-router-dom';

import Success from '../../../assets/images/gifs/success.gif';
import PlusIcon from '../../../assets/images/svgs/blue-plus.svg';
import Twitter from '../../../assets/images/svgs/twitter.svg';
import { CustomButton, Radio } from '../../../ui';
import { PagesRoutes } from '../../../routes';
import { TwitterCallbackResponse } from '../social-accounts.types';
import { StorageKeys, useStorage } from '../../../shared';
import { useCallback } from 'react';

interface AccountConnectedSuccessProps {
    isLoading: boolean;
    connectedAccount: TwitterCallbackResponse['account'];
    onAddAnotherAccount: () => void;
    onDisconnect: () => void;
}

export const AccountConnectedSuccess = ({
    onAddAnotherAccount,
    onDisconnect,
    connectedAccount,
    isLoading,
}: Readonly<AccountConnectedSuccessProps>) => {
    const navigate = useNavigate();
    const { getItem } = useStorage();

    const handleContinue = useCallback(() => {
        const isComingFromAccountManagement = getItem(
            StorageKeys.IS_COMING_FROM_ACCOUNT_MANAGEMENT
        );
        if (isComingFromAccountManagement) {
            navigate(PagesRoutes.ACCOUNT_MANAGEMENT);
        } else {
            navigate(PagesRoutes.HOME);
        }
    }, [getItem, navigate]);

    return (
        <div className="flex flex-col md:max-w-[374px] bg-white rounded-xl px-6 w-full">
            <img
                src={Success}
                alt="success"
                className="space-y-4 w-36 h-36 mx-auto"
            />
            <h2 className="text-center text-[#263238] font-medium text-[22px] leading-[124%] tracking-[0.25px]">
                Account Connected
            </h2>
            <p className="text-center text-[#263238] text-sm leading-[150%] tracking-[0.15px]">
                Congratulations your X account has been successfully connected
                with Flagstaff Social
            </p>
            <div className="rounded-lg p-4 bg-[#F8FAFC] w-full space-y-3 mt-6">
                <div className="rounded-xl p-4 bg-white w-full border border-[#9AA4B21A]">
                    <div className="flex justify-between items center gap-2 mb-3">
                        <div>
                            <img
                                src={Twitter}
                                alt="twitter"
                                className="w-8 h-8"
                            />
                        </div>
                        <div>
                            <Radio label="" checked={true} />
                        </div>
                    </div>
                    <h3 className="text-lg leading-6 text-[#263238]">
                        {connectedAccount?.name}
                    </h3>
                    <p className="text-xs text-[#4B5565] mb-6">
                        {connectedAccount?.username_twitter}
                    </p>
                    <CustomButton
                        className="w-full"
                        variant="outline"
                        onClick={onDisconnect}
                        isSubmitting={isLoading}
                    >
                        Disconnect
                    </CustomButton>
                </div>
                {
                    <CustomButton
                        onClick={onAddAnotherAccount}
                        variant="outlineNoBorderPrimary"
                        prefixIcon={
                            <img src={PlusIcon} alt="plus" className="" />
                        }
                        className="w-full my-5 text-[#3C4194]"
                    >
                        Add another Account
                    </CustomButton>
                }
            </div>
            <CustomButton
                onClick={handleContinue}
                variant="primary"
                className="w-full my-6"
            >
                Continue
            </CustomButton>
        </div>
    );
};
