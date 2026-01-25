import { lazy, Suspense, useCallback, useEffect, useState } from 'react';

import {
    getPlatformIcon,
    ProfileRoleLabels,
    StorageKeys,
    useGetConnectedSocialAccounts,
    useStorage,
    useDisconnectSocialAccount,
    QueryKeys,
} from '../../shared';
import { CustomButton, EmptyState, Loader, Modal } from '../../ui';
import toastHelper from '../../lib/tostify.helper';

import PlusIcon from '../../assets/images/svgs/plus.svg?react';
import EmptyStateIcon from '../../assets/images/svgs/posts-empty-state.svg';
import { useQueryClient } from '@tanstack/react-query';

const PickSocialAccountModalContent = lazy(
    () => import('./components/pick-social-platform')
);

const AccountManagement = () => {
    const queryClient = useQueryClient();
    const { getItem, removeItem } = useStorage();

    const [disconnectingAccountId, setDisconnectingAccountId] = useState<
        number | null
    >(null);
    const [shouldShowModal, setShouldShowModal] = useState(false);

    const { mutate: disconnectAccount, isPending } =
        useDisconnectSocialAccount();

    const {
        data = [],
        isLoading,
        error,
        isError,
        isFetching,
    } = useGetConnectedSocialAccounts();

    const handleDisconnect = useCallback(
        (accountId: number) => {
            setDisconnectingAccountId(accountId);
            disconnectAccount(
                {
                    account_id: accountId,
                },
                {
                    onSuccess: (res) => {
                        toastHelper.success(
                            res?.message ?? 'Account Disconnected Successfully'
                        );
                        queryClient.invalidateQueries({
                            queryKey: [QueryKeys.GET_CONNECTED_SOCIAL_ACCOUNTS],
                        });
                        setDisconnectingAccountId(null);
                    },
                    onError: (err) => {
                        const detail =
                            err.response?.data?.detail ??
                            'Account Disconnection failed';
                        toastHelper.error(detail);
                        setDisconnectingAccountId(null);
                    },
                }
            );
        },
        [disconnectAccount, queryClient]
    );

    useEffect(() => {
        if (isError && error) {
            const detail =
                error?.response?.data?.detail ??
                'Unable to get Connected Social Accounts';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    useEffect(() => {
        removeItem(StorageKeys.CONNECTED_ACCOUNT);
        removeItem(StorageKeys.IS_COMING_FROM_ACCOUNT_MANAGEMENT);
    }, [removeItem]);

    if (isLoading || isFetching) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader />
            </div>
        );
    }

    const role = getItem(StorageKeys.USER_ROLE);
    const shouldShowEmptyState =
        !isFetching && !isLoading && Array.isArray(data) && data.length === 0;

    return (
        <div className="bg-[#FFFFFF66] rounded-2xl p-6 min-h-[calc(100vh-80px)] mb-6 pb-20 relative z-10 overflow-auto">
            <div className="flex items-center justify-between gap-5 flex-wrap">
                <div>
                    <h1 className="text-[22px] font-medium text-[#000000DE] leading-[124%] tracking-[0.25px]">
                        {shouldShowEmptyState
                            ? 'Account Management'
                            : 'Manage Social Accounts'}
                    </h1>
                    <p className="text-base font-medium text-[#4B5565] leading-[150%] tracking-[0.15px]">
                        {shouldShowEmptyState
                            ? 'Connect your social accounts to start creating personalized posts and content effortlessly.'
                            : 'Add your all social media accounts here'}
                    </p>
                </div>
            </div>

            {shouldShowEmptyState ? (
                <div className="mt-5">
                    <EmptyState
                        title="Connect Social Acount"
                        description="Start by adding your first social profile."
                        buttonText="Add Account"
                        icon={EmptyStateIcon}
                        onButtonClick={() => setShouldShowModal(true)}
                        linesColor="dfdede"
                        shouldShowButton={role !== ProfileRoleLabels.VIEW_ONLY}
                        buttonPrefix={<PlusIcon className="stroke-white" />}
                    />
                </div>
            ) : (
                <div
                    className="grid grid-cols-1 
                        sm:grid-cols-1
                        md:grid-cols-4 
                        lg:grid-cols-7 gap-4 mt-6"
                >
                    {data.map((account) => (
                        <div
                            key={account.id}
                            className="rounded-xl p-6 bg-[#FFFFFF80] w-full"
                        >
                            <div className="flex justify-between items-center mb-3">
                                <img
                                    src={getPlatformIcon(
                                        account.social_platform
                                    )}
                                    alt={account.social_platform}
                                    className="w-8 h-8"
                                />
                            </div>

                            <h3 className="text-lg leading-6 text-[#263238]">
                                {account.account_holder_name}
                            </h3>
                            <p className="text-xs text-[#4B5565] mb-6">
                                @{account.social_username}
                            </p>

                            <CustomButton
                                isSubmitting={
                                    isPending &&
                                    disconnectingAccountId === account.id
                                }
                                className="w-full"
                                variant="outline"
                                onClick={() => handleDisconnect(account?.id)}
                                disabled={
                                    role !== ProfileRoleLabels.BRAND_ADMIN
                                }
                            >
                                Disconnect
                            </CustomButton>
                        </div>
                    ))}
                    <button
                        disabled={isPending}
                        onClick={() => setShouldShowModal(true)}
                    >
                        <div className="rounded-xl flex flex-col gap-3 justify-center items-center p-6 bg-transparent w-full h-full border border-[#E2E2E2]">
                            <PlusIcon className="w-8 h-8" />
                            <h3 className="text-center tracking-[0.15px] font-medium text-[18px]">
                                Add another account
                            </h3>
                        </div>
                    </button>
                </div>
            )}

            {shouldShowModal && (
                <Modal
                    isOpen={shouldShowModal}
                    onClose={() => setShouldShowModal(false)}
                    title="Lets pick your Social Accounts"
                    className="max-w-[573px]"
                >
                    <Suspense
                        fallback={
                            <div className="p-10">
                                <Loader message="Loading Social Platforms" />
                            </div>
                        }
                    >
                        <PickSocialAccountModalContent />
                    </Suspense>
                </Modal>
            )}
        </div>
    );
};

export default AccountManagement;
