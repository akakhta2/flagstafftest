import { useCallback, useEffect, useState } from 'react';

import { useParams } from 'react-router-dom';

import {
    Chips,
    CustomButton,
    Loader,
    Modal,
    ProgressBar,
    PurchaseCredits,
} from '../../ui';
import { useGetTeamMemberProfileData } from './api';
import { ProfileRoleLabels, StorageKeys, useStorage } from '../../shared';
import { InviteMembersModalContent } from './components';
import {
    getChipsLabel,
    getChipsVarient,
    TeamMemberStatus,
} from './team-management.constants';
import toastHelper from '../../lib/tostify.helper';

import ArrowUpRightIcon from '../../assets/images/svgs/arrow-up-right.svg';
import AvatarIcon from '../../assets/images/svgs/avatar.svg';
import { canPurchaseCredits } from '../../lib';

const TeamMemberProfile = () => {
    const { id } = useParams<{ id: string }>();
    const { getItem } = useStorage();

    const [shouldOpen, setShouldOpen] = useState(false);
    const [showPurchaseCreditsModal, setShowPurchaseCreditsModal] =
        useState(false);

    const loggedInUserEmail = getItem(StorageKeys.USER_DETAIL)?.email;
    const role = getItem(StorageKeys.USER_ROLE);

    const { data, isLoading, isError, error, isFetching } =
        useGetTeamMemberProfileData(Number(id));

    const handlePurchase = useCallback(() => {
        setShowPurchaseCreditsModal(false);
    }, []);

    useEffect(() => {
        if (isError && error) {
            const detail =
                error?.response?.data?.detail ?? 'Unable to get team members';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    const shouldEditProfile =
        role !== ProfileRoleLabels.TEAM_MEMBER &&
        role !== ProfileRoleLabels.VIEW_ONLY &&
        (data?.role !== ProfileRoleLabels.BRAND_ADMIN ||
            role === ProfileRoleLabels.BRAND_ADMIN) &&
        data?.email !== loggedInUserEmail &&
        !isLoading &&
        !isFetching &&
        !isError;

    return (
        <div className="bg-[#FFFFFFCC] rounded-xl p-6 relative z-10 min-h-[calc(100vh-80px)] flex flex-col overflow-auto space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                    <h1 className="text-[22px] font-medium text-[#000000DE] leading-[124%] tracking-[0.25px]">
                        User Profile
                    </h1>
                    <p className="text-base font-medium text-[#4B5565] leading-[150%] tracking-[0.15px]">
                        Quickly review and manage the user’s details
                    </p>
                </div>
                {shouldEditProfile && (
                    <div>
                        <CustomButton
                            variant="outline"
                            onClick={() => setShouldOpen(true)}
                        >
                            Edit User Profile
                        </CustomButton>
                    </div>
                )}
            </div>
            {(isLoading || isFetching) && (
                <div className="flex items-center justify-center py-6">
                    <Loader />
                </div>
            )}
            {!isLoading && !isFetching && !isError && data && (
                <div className="grow bg-[#FFFFFFCC] rounded-xl p-4 flex flex-col space-y-2">
                    <div className="bg-[#F8FAFC] rounded-xl p-4 flex flex-col gap-2">
                        <div className="flex items-center gap-1">
                            <div>
                                <img
                                    src={data.image || AvatarIcon}
                                    alt="profile"
                                    className="w-12 h-12 rounded-full"
                                />
                            </div>
                            <div className="flex flex-col">
                                <div className="flex gap-2">
                                    <h4 className="text-[#000000DE] font-medium text-[22px] leading-[124%] tracking-[0.25px]">
                                        {data.name}{' '}
                                        <Chips
                                            variant={getChipsVarient(
                                                data.status as TeamMemberStatus
                                            )}
                                            value={getChipsLabel(
                                                data.status as TeamMemberStatus
                                            )}
                                            className="relative top-[-5px]"
                                        />
                                    </h4>
                                </div>
                                <div>
                                    <p className="text-[#00000099] text-base leading-[150%] font-medium tracking-[0.15px]">
                                        {data.role}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            <div className="grow">
                                <h3 className="text-[#546E7A] text-base leading-[150%] tracking-[0.15px]">
                                    Email
                                </h3>
                                <p className="text-[#000000DE] text-[18px] leading-[160%] font-medium tracking-[0.15px]">
                                    {data.email}
                                </p>
                            </div>
                            <div className="grow">
                                <h3 className="text-[#546E7A] text-base leading-[150%] tracking-[0.15px]">
                                    Post Created
                                </h3>
                                <p className="text-[#000000DE] text-[18px] leading-[160%] font-medium tracking-[0.15px]">
                                    {data.post_count}
                                </p>
                            </div>
                            <div className="grow">
                                <h3 className="text-[#546E7A] text-base leading-[150%] tracking-[0.15px]">
                                    Campaigns Created
                                </h3>
                                <p className="text-[#000000DE] text-[18px] leading-[160%] font-medium tracking-[0.15px]">
                                    {data.campaign_count}
                                </p>
                            </div>
                            <div className="grow">
                                <h3 className="text-[#546E7A] text-base leading-[150%] tracking-[0.15px]">
                                    Associated Brands
                                </h3>
                                {Array.isArray(data.brands) &&
                                    data.brands.map((brand) => (
                                        <Chips
                                            key={brand?.id}
                                            variant="secondary"
                                            value={brand?.name}
                                            suffix={
                                                <img
                                                    src={ArrowUpRightIcon}
                                                    alt="arrow up right icon"
                                                />
                                            }
                                        />
                                    ))}
                            </div>
                        </div>
                    </div>
                    {data.creditsUsage && (
                        <div className="space-y-2">
                            <h6 className="text-[#000000DE] font-medium leading-[150%] tracking-[0.15px] text-base">
                                Availabe Credits
                            </h6>
                            <div className="flex items-center justify-between flex-wrap gap-3 bg-[#F8FAFC] rounded-xl p-4 ">
                                <div className="sm:min-w-[292px]">
                                    <ProgressBar
                                        total={data.creditsUsage.total ?? 0}
                                        current={
                                            data.creditsUsage.remaining ?? 0
                                        }
                                        label="Available Credits"
                                    />
                                </div>
                                {canPurchaseCredits() && (
                                    <div>
                                        <CustomButton
                                            onClick={() =>
                                                setShowPurchaseCreditsModal(
                                                    true
                                                )
                                            }
                                            variant="outline"
                                        >
                                            Add Credits
                                        </CustomButton>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
            {shouldOpen && (
                <Modal
                    isOpen={shouldOpen}
                    onClose={() => setShouldOpen(false)}
                    title="Edit User Profile"
                    className="max-w-[568px]"
                >
                    <InviteMembersModalContent
                        closeModal={() => setShouldOpen(false)}
                        defaultValues={{
                            email: data?.email,
                            role: data?.role,
                            brand_id: data?.brands[0]?.id,
                        }}
                    />
                </Modal>
            )}
            {showPurchaseCreditsModal && (
                <Modal
                    isOpen={showPurchaseCreditsModal}
                    onClose={() => setShowPurchaseCreditsModal(false)}
                    title="Purchase Bundles"
                    className="w-[427px]"
                    closeOnBackdropClick={false}
                >
                    <PurchaseCredits onPurchase={handlePurchase} />
                </Modal>
            )}
        </div>
    );
};

export default TeamMemberProfile;
