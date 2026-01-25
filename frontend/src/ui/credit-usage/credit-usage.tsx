import { lazy, Suspense, useCallback, useMemo, useState } from 'react';

import { format } from 'date-fns';

import {
    CustomButton,
    Loader,
    Modal,
    ProgressBar,
    PurchaseCredits,
    Table,
} from '../../ui';
import {
    CreditUsageBreakdownFilters,
    ProfileRoleLabels,
    StorageKeys,
    useStorage,
} from '../../shared';

import calenderIcon from '../../assets/images/svgs/calender.svg';

const DateFilterModalContent = lazy(
    () => import('../date-filter-modal-content')
);

interface CreditUsageProps {
    credits: {
        total: number;
        remaining: number;
    };
    records: Array<{
        activity: string;
        user: string;
        credit_spend: string;
        date: Date;
    }>;
    onHandleDateFilter?: (filters: CreditUsageBreakdownFilters) => void;
}

export const CreditUsage = ({
    credits,
    records = [],
    onHandleDateFilter,
}: Readonly<CreditUsageProps>) => {
    const { getItem } = useStorage();

    const [showPurchaseCreditsModal, setShowPurchaseCreditsModal] =
        useState(false);
    const [showDateFilterModal, setShowDateFilterModal] = useState(false);

    const role = getItem(StorageKeys.USER_ROLE);

    const columns = useMemo(
        () => [
            {
                accessorKey: 'activity',
                header: 'Activity',
            },
            {
                accessorKey: 'user',
                header: 'User',
            },
            {
                accessorKey: 'credit_spend',
                header: 'Credit Spend',
            },
            {
                accessorKey: 'date',
                header: 'Date',
                cell: ({ cell }) => {
                    const value = cell.getValue();
                    return value ? format(value, 'dd MMM yyyy') : '-';
                },
            },
        ],
        []
    );

    const handlePurchase = useCallback(() => {
        setShowPurchaseCreditsModal(false);
    }, []);

    const handleDateFilter = useCallback(
        (startDate, endDate) => {
            onHandleDateFilter?.({
                startDate,
                endDate,
            });
        },
        [onHandleDateFilter]
    );

    const canPurchaseCredits =
        role === ProfileRoleLabels.BRAND_ADMIN ||
        role === ProfileRoleLabels.FLAG_STAFF_SOCIAL_ADMIN ||
        role === ProfileRoleLabels.ENTERPRISE_ADMIN;

    return (
        <>
            <div className="space-y-3">
                <h5 className="font-medium text-[22px] text-[#000000DE]">
                    Credit Usage Breakdown
                </h5>
                <div className="flex gap-2 items-center">
                    <p className="text-sm text-[#00000099]">
                        <span className="text-[22px] text-[#000000DE] font-medium align-bottom">
                            {credits?.remaining ?? 0}
                        </span>{' '}
                        of {credits?.total ?? 0}
                    </p>
                    <div className="lg:min-w-[292px]">
                        <ProgressBar
                            label=""
                            showSummary={false}
                            total={credits?.total ?? 0}
                            current={credits?.remaining ?? 0}
                        />
                    </div>
                    <div className="grow justify-end flex-shrink-0 flex gap-2">
                        {canPurchaseCredits && (
                            <div>
                                <CustomButton
                                    onClick={() =>
                                        setShowPurchaseCreditsModal(true)
                                    }
                                    variant="outline"
                                >
                                    Add Credits
                                </CustomButton>
                            </div>
                        )}
                        <div>
                            <CustomButton
                                onClick={() => setShowDateFilterModal(true)}
                                variant="outline"
                                suffixIcon={
                                    <img
                                        src={calenderIcon}
                                        alt="calender icon"
                                    />
                                }
                            >
                                Custom Date
                            </CustomButton>
                        </div>
                    </div>
                </div>
                <Table
                    showPagination={false}
                    data={records ?? []}
                    columns={columns}
                    pageCount={1}
                />
            </div>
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
            {showDateFilterModal && (
                <Modal
                    isOpen={showDateFilterModal}
                    onClose={() => setShowDateFilterModal(false)}
                    title="Choose a Date Range"
                    className="w-[569px]"
                    closeOnBackdropClick={false}
                >
                    <Suspense
                        fallback={
                            <div className="p-10">
                                <Loader />
                            </div>
                        }
                    >
                        <DateFilterModalContent
                            onApplyFilter={handleDateFilter}
                        />
                    </Suspense>
                </Modal>
            )}
        </>
    );
};
