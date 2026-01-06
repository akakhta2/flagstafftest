import { useState } from 'react';

import { CustomButton, Modal, PurchaseCredits } from '..';

import CloseIcon from '../../assets/images/svgs/close-black.svg';
import CoinsIcon from '../../assets/images/svgs/coins.svg';
import { canPurchaseCredits } from '../../lib';

interface LowCreditsWarningBannerProps {
    availableCredits: number;
    onClose: () => void;
}

export const LowCreditsWarningBanner = ({
    availableCredits,
    onClose,
}: Readonly<LowCreditsWarningBannerProps>) => {
    const [showPurchaseCreditsModal, setShowPurchaseCreditsModal] =
        useState(false);
    return (
        <>
            <div className="flex items-center justify-between gap-2 pl-3 pr-6 py-2 rounded-xl bg-white mb-4">
                <div>
                    <div className="flex gap-3 items-center">
                        <img src={CoinsIcon} alt="coins" className="w-5 h-5" />
                        <div>
                            <h6 className="text-base text-[#000000DE] font-medium">
                                You are low on credits
                            </h6>
                            <p className="text-sm leading-6 text-[#00000099]">
                                You have{' '}
                                <span className="font-medium text-[#EF5350]">
                                    {availableCredits}
                                    {availableCredits && availableCredits > 1
                                        ? ' credits'
                                        : ' credit'}
                                </span>{' '}
                                remaining, add more anytime by purchasing a
                                credit bundle.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="flex gap-4 items-center">
                    {canPurchaseCredits() && (
                        <CustomButton
                            onClick={() => setShowPurchaseCreditsModal(true)}
                        >
                            Purchase Credits
                        </CustomButton>
                    )}
                    <button onClick={onClose}>
                        <img src={CloseIcon} alt="close icon" />
                    </button>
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
                    <PurchaseCredits
                        onPurchase={() => setShowPurchaseCreditsModal(false)}
                    />
                </Modal>
            )}
        </>
    );
};
