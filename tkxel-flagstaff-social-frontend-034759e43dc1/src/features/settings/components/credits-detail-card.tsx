import { memo, Suspense, useCallback, useState } from 'react';

import {
    CustomButton,
    Loader,
    Modal,
    ProgressBar,
    PurchaseCredits,
} from '../../../ui';
import { SubscriptionsAndPaymentResponse } from '../settings.types';
import { canPurchaseCredits } from '../../../lib';

interface CreditsDetailCardProps {
    credits: SubscriptionsAndPaymentResponse['credits_usage'];
}

const CreditsDetailCard = ({ credits }: Readonly<CreditsDetailCardProps>) => {
    const [showPurchaseCreditsModal, setShowPurchaseCreditsModal] =
        useState(false);

    const handlePurchase = useCallback(() => {
        setShowPurchaseCreditsModal(false);
    }, []);

    return (
        <>
            <div className="mt-3">
                <h6 className="font-medium text-base text-[#000000DE] tracking-[0.15px] mb-2">
                    Credits
                </h6>
                <div className="bg-white border border-[#9AA4B21A] rounded-xl p-4 flex gap-2 items-center">
                    <p className="text-sm text-[#00000099]">
                        Total Available Credits{' '}
                        <span className="text-[22px] text-[#000000DE] font-medium ml-3 align-bottom">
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
                    {canPurchaseCredits() && (
                        <div className="grow text-right flex-shrink-0">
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
                </div>
            </div>
            {showPurchaseCreditsModal && (
                <Modal
                    isOpen={showPurchaseCreditsModal}
                    onClose={() => setShowPurchaseCreditsModal(false)}
                    title="Purchase Bundles"
                    className="w-[427px]"
                    closeOnBackdropClick={false}
                >
                    <Suspense fallback={<Loader message="Loading" />}>
                        <PurchaseCredits onPurchase={handlePurchase} />
                    </Suspense>
                </Modal>
            )}
        </>
    );
};

export const MemoizedCredits = memo(CreditsDetailCard);
