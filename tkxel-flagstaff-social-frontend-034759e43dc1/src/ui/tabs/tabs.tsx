import { useState, ReactNode } from 'react';

import clsx from 'clsx';

interface TabItem {
    label: string;
    value: string;
    content: ReactNode;
    count?: number;
}

interface TabsProps {
    tabs: TabItem[];
    defaultActive?: string;
    className?: string;
    showCount?: boolean;
}

export const Tabs = ({
    tabs,
    defaultActive,
    showCount = false,
    className = '',
}: Readonly<TabsProps>) => {
    const [activeTab, setActiveTab] = useState(defaultActive || tabs[0]?.value);

    return (
        <div className={clsx('flex flex-col', className)}>
            {/* --- Header --- */}
            <div className="gap-8 text-[13px] font-medium text-[#00000099] tracking-[0.4px] leading-6">
                {tabs.map((tab) => {
                    const isActive = tab.value === activeTab;
                    return (
                        <button
                            key={tab.value}
                            onClick={() => setActiveTab(tab.value)}
                            className={clsx(
                                'relative pb-[6px] px-4 transition-colors duration-200',
                                isActive
                                    ? 'text-[#3C4194] font-medium'
                                    : 'text-[#4B5565] hover:text-[#3C4194]'
                            )}
                        >
                            {tab.label}
                            {showCount && typeof tab.count === 'number' && (
                                <span
                                    className={clsx(
                                        'ml-2 text-xs font-medium px-2 py-1 rounded-full',
                                        isActive
                                            ? 'bg-[#3C4194] text-white'
                                            : 'bg-[#4B5565] text-white'
                                    )}
                                >
                                    {tab.count}
                                </span>
                            )}
                            {isActive && (
                                <span className="absolute left-0 bottom-0 w-full h-[2px] bg-[#3C4194] rounded-sm"></span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* --- Content --- */}
            <div className="pt-4">
                {tabs.map(
                    (tab) =>
                        tab.value === activeTab && (
                            <div key={tab.value} className="animate-fadeIn">
                                {tab.content}
                            </div>
                        )
                )}
            </div>
        </div>
    );
};
