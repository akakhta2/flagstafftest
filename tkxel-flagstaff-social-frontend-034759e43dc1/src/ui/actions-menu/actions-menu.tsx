import { useState, useRef, useEffect, ReactNode } from 'react';

import ActionDots from '../../assets/images/svgs/action-dots.svg';

export interface ActionItem {
    label: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
    isAvailableAction?: boolean;
    icon?: string;
}

interface ActionMenuProps {
    items: ActionItem[];
    icon?: ReactNode;
    align?: 'left' | 'right';
    className?: string;
    buttonStyle?: string;
}

export const ActionMenu = ({
    items,
    icon,
    align = 'left',
    className = '',
    buttonStyle = 'py-2 px-5 hover:bg-gray-100 rounded-full',
}: Readonly<ActionMenuProps>) => {
    const [open, setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={menuRef}>
            {items?.length > 0 &&
                items.some((item) => item.isAvailableAction) && (
                    <button
                        onClick={(e) => {
                            setOpen((prev) => !prev);
                            e.stopPropagation();
                        }}
                        className={buttonStyle}
                    >
                        {icon || <img src={ActionDots} alt="action-dots" />}
                    </button>
                )}

            {open && (
                <div
                    className={`absolute top-0 ${
                        align === 'right' ? 'right-0' : '-left-40'
                    } mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-10 ${className}`}
                >
                    {items.map(
                        (item) =>
                            item?.isAvailableAction && (
                                <button
                                    key={item.label}
                                    onClick={(e) => {
                                        item.onClick(e);
                                        setOpen(false);
                                    }}
                                    className="block w-full text-left px-4 py-2 text-sm text-[#111827] hover:bg-gray-50"
                                >
                                    {item.icon && (
                                        <img
                                            src={item.icon}
                                            alt={item.icon}
                                            className="mr-2 inline-block align-text-top"
                                        />
                                    )}
                                    {item.label}
                                </button>
                            )
                    )}
                </div>
            )}
        </div>
    );
};
