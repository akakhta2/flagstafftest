import { ReactNode, useRef } from 'react';

import CloseIcon from '../../assets/images/svgs/close-black.svg';

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
    showCloseButton?: boolean;
    className?: string;
    closeOnBackdropClick?: boolean;
    icon?: string;
}

export const Modal = ({
    isOpen,
    onClose,
    title,
    children,
    icon,
    showCloseButton = true,
    className = '',
    closeOnBackdropClick = true,
}: Readonly<ModalProps>) => {
    const touchActivatedRef = useRef(false);

    if (!isOpen) return null;

    const handleClick = () => {
        if (touchActivatedRef.current) {
            touchActivatedRef.current = false;
            return;
        }
        onClose?.();
    };

    const handleTouchStart = () => {
        touchActivatedRef.current = true;
        onClose?.();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto">
            {/* Backdrop */}
            {closeOnBackdropClick ? (
                <button
                    type="button"
                    className="absolute inset-0 bg-black/15 backdrop-blur-sm"
                    aria-label="Close modal"
                    onClick={handleClick}
                    onTouchStart={handleTouchStart}
                />
            ) : (
                <div className="absolute inset-0 bg-black/5 backdrop-blur-sm" />
            )}

            {/* Modal Content */}
            <div
                className={`shadow-lg relative bg-white rounded-xl border border-[#E4E4E7] w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto ${className}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? 'modal-title' : undefined}
            >
                {/* Header */}
                {(title || showCloseButton) && (
                    <div className="flex items-center justify-between">
                        {title && (
                            <h2
                                id="modal-title"
                                className="text-[22px] font-medium text-[#000000DE] leading-[124%] tracking-[0.25px]"
                            >
                                {icon && (
                                    <img
                                        src={icon}
                                        alt={`${title} icon`}
                                        className="inline-block mr-2"
                                    />
                                )}
                                {title}
                            </h2>
                        )}
                        {showCloseButton && (
                            <button
                                onClick={onClose}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <img src={CloseIcon} alt="Close" />
                            </button>
                        )}
                    </div>
                )}

                {/* Body */}
                <div>{children}</div>
            </div>
        </div>
    );
};
