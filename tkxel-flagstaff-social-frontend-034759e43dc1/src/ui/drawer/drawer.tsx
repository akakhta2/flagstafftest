import { ReactNode, useEffect } from 'react';

import CloseIcon from '../../assets/images/svgs/close-black.svg';

interface DrawerProps {
    isOpen: boolean;
    onClose: () => void;
    title: ReactNode;
    children: ReactNode;
    className?: string;
}

export const Drawer = ({
    isOpen,
    onClose,
    title,
    children,
    className = '',
}: Readonly<DrawerProps>) => {
    // Handle escape key
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, onClose]);

    // Prevent body scroll when drawer is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <>
            {/* Overlay */}
            <div
                role="button"
                tabIndex={0}
                aria-label="Close overlay"
                className="fixed inset-0 bg-black bg-opacity-15 z-40"
                onClick={onClose}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onClose();
                }}
            />

            {/* Drawer */}
            <div
                className={`fixed top-0 right-0 h-full w-[464px] bg-white shadow-[0_20px_24px_-4px_rgba(16,24,40,0.08),0_8px_8px_-4px_rgba(16,24,40,0.03)] z-50 transform transition-transform duration-300 ease-in-out p-4 ${
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                } ${className}`}
            >
                {/* Header */}
                <div className="flex items-center justify-between pb-3">
                    <div>
                        <h2 className="text-lg font-medium text-[#263238]">
                            {title}
                        </h2>
                    </div>
                    <button type="button" onClick={onClose}>
                        <img src={CloseIcon} alt="Close Icon" />
                    </button>
                </div>
                <div className="border-b border-[#EEEEEE] mb-4 -mx-4"></div>

                {/* Content */}
                <div className="h-full overflow-y-auto">{children}</div>
            </div>
        </>
    );
};
