import { useState, useRef, useEffect } from 'react';

import CloseIcon from '../../assets/images/svgs/close-black.svg';

const ALL_LOCATIONS = [
    'California, US',
    'New York, US',
    'Canada',
    'Connecticut',
    'Florida, USA',
    'Texas, USA',
];

interface LocationMultiSelectProps {
    value: string[];
    onChange: (value: string[]) => void;
}

export const LocationMultiSelect = ({
    value,
    onChange,
}: Readonly<LocationMultiSelectProps>) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const filtered = ALL_LOCATIONS.filter((loc) =>
        loc.toLowerCase().includes(query.toLowerCase())
    );

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (!containerRef.current?.contains(e.target as Node))
                setOpen(false);
        };
        window.addEventListener('mousedown', handler);
        return () => window.removeEventListener('mousedown', handler);
    }, []);

    const toggleLocation = (loc: string) => {
        if (value.includes(loc)) onChange(value.filter((l) => l !== loc));
        else onChange([...value, loc]);
    };

    const visibleChips = value.slice(0, 3);
    const remainingCount = value.length - visibleChips.length;

    return (
        <div className="relative w-full" ref={containerRef}>
            {/* Input Bar */}
            <div
                onClick={() => setOpen((o) => !o)}
                className="flex items-center flex-wrap gap-2 min-h-[48px] border rounded-xl px-3 py-2 bg-white shadow-sm cursor-pointer"
            >
                {visibleChips.map((loc) => (
                    <span
                        key={loc}
                        className="bg-white border border-[#EAECF0] text-[#757575] text-sm px-2 py-1 rounded-lg flex items-center gap-1"
                    >
                        {loc}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                toggleLocation(loc);
                            }}
                        >
                            <img
                                src={CloseIcon}
                                alt="Close Icon"
                                className="h-[10px] w-[10px]"
                            />
                        </button>
                    </span>
                ))}

                {remainingCount > 0 && (
                    <div className="font-medium text-sm text-[#667085] leading-5 flex items-center gap-1">
                        <span className="bg-[#545BD1] text-white text-[10px] font-semibold px-2 rounded-full">
                            {remainingCount}
                        </span>{' '}
                        More
                    </div>
                )}
            </div>

            {/* Dropdown */}
            {open && (
                <div className="absolute z-50 mt-2 w-full bg-white border rounded-xl shadow-lg p-3 max-h-40 overflow-y-auto animate-fadeIn">
                    {/* Search Box */}
                    <input
                        className="w-full border rounded-lg p-2 mb-3"
                        placeholder="Search locations..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />

                    {filtered.map((loc) => {
                        const checked = value.includes(loc);
                        return (
                            <label
                                key={loc}
                                className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 cursor-pointer"
                            >
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleLocation(loc)}
                                    className="accent-blue-600 w-4 h-4"
                                />
                                <span className="text-sm text-gray-800">
                                    {loc}
                                </span>
                            </label>
                        );
                    })}

                    {filtered.length === 0 && (
                        <p className="text-center text-gray-400 py-3 text-sm">
                            No results found
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};
