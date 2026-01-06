import { useState } from 'react';
import { CustomButton, Modal, PurchaseCredits } from '..';
import { canPurchaseCredits } from '../../lib';

interface CreditsEndAlertProps {
    onAction?: () => void;
}

export const CreditsEndAlert = ({
    onAction,
}: Readonly<CreditsEndAlertProps>) => {
    const [showPurchaseCreditsModal, setShowPurchaseCreditsModal] =
        useState(false);
    return (
        <>
            <div>
                <p className="text-sm text-[#4B5565] leading-[143%] tracking-[0.17px]">
                    You're out of credits. To get <strong>AI response</strong>{' '}
                    you need credits.{' '}
                    {canPurchaseCredits()
                        ? 'Do you want to purchase credits now?'
                        : ''}
                </p>
                <div className="flex gap-2 mt-3">
                    <div className="grow">
                        <CustomButton
                            className="w-full"
                            variant="outlineNoBorder"
                            onClick={() => {
                                onAction?.();
                            }}
                        >
                            {canPurchaseCredits() ? 'Cancel' : 'Close'}
                        </CustomButton>
                    </div>
                    {canPurchaseCredits() && (
                        <div className="grow">
                            <CustomButton
                                className="w-full"
                                onClick={() => {
                                    setShowPurchaseCreditsModal(true);
                                }}
                            >
                                Yes, Purchase Credits Bundle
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
                    <PurchaseCredits
                        onPurchase={() => {
                            setShowPurchaseCreditsModal(false);
                            onAction?.();
                        }}
                    />
                </Modal>
            )}
        </>
    );
};
