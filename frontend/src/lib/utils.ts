import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { ProfileRoleLabels, StorageKeys, useStorage } from '../shared';

export const restoreAccessToken = () => {
    const { getItem } = useStorage();
    return getItem(StorageKeys.TOKEN);
};

export const twitterAuthVersion = () => {
    const twitterAuthVersion = import.meta.env.VITE_TWITTER_AUTH_VERSION;
    return String(twitterAuthVersion ?? '1.0.0');
};

export const formatCount = (num?: number): string => {
    if (num == null || Number.isNaN(num)) return '0';

    if (num < 1000) return num.toString();
    if (num < 1_000_000)
        return `${(num / 1000).toFixed(num % 1000 < 100 ? 0 : 1)}k`;
    if (num < 1_000_000_000)
        return `${(num / 1_000_000).toFixed(num % 1_000_000 < 100_000 ? 0 : 1)}M`;
    return `${(num / 1_000_000_000).toFixed(1)}B`;
};

export const getRoleLabel = (role: string): string => {
    switch (role) {
        case 'brand_admin':
            return 'Brand Admin';
        case 'manager':
            return 'Manager';
        case 'team_member':
            return 'Team Member';
        case 'view_only':
            return 'View Only';
        case 'enterprise_admin':
            return 'Enterprise Admin';
        case 'flagstaff_social_admin':
            return 'Flagstaff Social Admin';
        default:
            return 'Other';
    }
};

export const cleanFilters = (filters: any) => {
    return Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => {
            return (
                value !== false &&
                value !== undefined &&
                value !== null &&
                value !== ''
            );
        })
    );
};

// utils/dateFormatter.js
export const formatUTCDate = (dateString) => {
    if (!dateString) return '';

    const date = new Date(dateString);
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = date.toUTCString().slice(8, 11);
    const year = date.getUTCFullYear();
    const hours = date.getUTCHours();
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');

    const ampm = hours >= 12 ? 'PM' : 'AM';
    const twelveHour = hours % 12 || 12;

    return `${day} ${month} ${year} - ${twelveHour}:${minutes} ${ampm}`;
};

export const pad = (n: number): string => n.toString().padStart(2, '0');

export const convertTo24h = (hour: number, amPm: string): number => {
    let h = hour % 12;
    if (amPm === 'PM') h += 12;
    return h;
};

export const buildISODateString = (
    date: Date,
    hour: number,
    minute: number,
    amPm: string
): string => {
    const h = convertTo24h(hour, amPm);
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());

    return `${year}-${month}-${day}T${pad(h)}:${pad(minute)}`;
};

export const isPastDateTime = (dateString: string): boolean => {
    const selectedDateTime = new Date(dateString);
    const currentDateTime = new Date();
    return selectedDateTime <= currentDateTime;
};

export const formatAndValidateDateTime = (
    selectedDate: Date,
    hour: number,
    minute: number,
    amPm: string
): {
    dateString: string;
    isValid: boolean;
    errorMessage?: string;
} => {
    const dateString = buildISODateString(selectedDate, hour, minute, amPm);

    if (isPastDateTime(dateString)) {
        return {
            dateString,
            isValid: false,
            errorMessage: 'Cannot schedule post for past date and time',
        };
    }

    return {
        dateString,
        isValid: true,
    };
};

export const formatUTCDateInDDMMMYYYY = (dateString) => {
    if (!dateString) return '';

    const date = new Date(dateString);
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = date.toUTCString().slice(8, 11);
    const year = date.getUTCFullYear();

    return `${day} ${month} ${year}`;
};

export const formatUTCTimeIn12HourFormat = (dateString: string): string => {
    if (!dateString) return '';

    const date = new Date(dateString);

    // Get UTC hours and minutes
    const hours = date.getUTCHours();
    const minutes = date.getUTCMinutes();

    // Convert to 12-hour format
    const displayHours = hours % 12 || 12;
    const amPm = hours < 12 ? 'AM' : 'PM';

    // Format with leading zero for minutes if needed
    const formattedMinutes = minutes.toString().padStart(2, '0');

    return `${displayHours}:${formattedMinutes} ${amPm}`;
};

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const canPurchaseCredits = () => {
    const { getItem } = useStorage();
    const role = getItem(StorageKeys.USER_ROLE);

    return (
        role === ProfileRoleLabels.BRAND_ADMIN ||
        role === ProfileRoleLabels.FLAG_STAFF_SOCIAL_ADMIN ||
        role === ProfileRoleLabels.ENTERPRISE_ADMIN
    );
};
