import { PostStatus, ProfileRoleLabels } from '.';

import TwitterIcon from '../assets/images/svgs/twitter.svg';
import FacebookIcon from '../assets/images/svgs/facebook.svg';
import TiktokIcon from '../assets/images/svgs/tiktok.svg';
import InstagramIcon from '../assets/images/svgs/instagram.svg';

export const StorageKeys = {
    TOKEN: 'token',
    REFRESH_TOKEN: 'refreshToken',
    USER_DETAIL: 'userDetail',
    CONNECTED_ACCOUNT: 'connectedAccount',
    TWITTER_STATE: 'twitter_state',
    TWITTER_ACCESS_TOKEN: 'twitter_access_token',
    CODE_VERIFIER: 'code_verifier',
    USER_NAME: 'userName',
    BRAND_NAME: 'brandName',
    USER_ROLE: 'userRole',
    TENANT_TYPE: 'tenantType',
    IS_COMING_FROM_ACCOUNT_MANAGEMENT: 'isComingFromAccountManagement',
} as const;

export const DEFAULT_PAGE_SIZE = 10;

export const DEFAULT_PAGE_NUMBER = 1;

export const getPlatformIcon = (platform: string) => {
    if (platform.toLowerCase() === 'twitter') {
        return TwitterIcon;
    }
    return null;
};

export const Accounts = {
    TWITTER: 'twitter',
    FACEBOOK: 'facebook',
    TIKTOK: 'tiktok',
    INSTAGRAM: 'instagram',
} as const;

export const AccountsLabel = {
    TWITTER: 'X (Twitter)',
} as const;

export const IconMap = {
    [Accounts.TWITTER]: TwitterIcon,
    [Accounts.FACEBOOK]: FacebookIcon,
    [Accounts.TIKTOK]: TiktokIcon,
    [Accounts.INSTAGRAM]: InstagramIcon,
} as const;

export const ENDPOINT_STALE_TIME = 15 * 60_000;

export const PostStatusLabelMap: Record<PostStatus, string> = {
    draft: 'In Draft',
    review: 'In Review',
    posted: 'Posted',
    scheduled: 'Scheduled',
    revision: 'Revision Requested',
    rejected: 'Rejected',
    all: 'All',
} as const;

export const getStatusChipsVarient = (status: PostStatus) => {
    switch (status) {
        case PostStatus.POSTED:
            return 'success';
        case PostStatus.SCHEDULED:
            return 'primary';
        case PostStatus.REVISION:
        case PostStatus.REVIEW:
            return 'warning';
        case PostStatus.DRAFT:
            return 'in_draft';
        default:
            return 'secondary';
    }
};

export const getStatusChipsLabel = (status: PostStatus) => {
    return PostStatusLabelMap[status];
};

export const countries = [
    { label: 'United States', value: 'US' },
    { label: 'Canada', value: 'CA' },
    { label: 'United Kingdom', value: 'GB' },
    { label: 'Australia', value: 'AU' },
    { label: 'Germany', value: 'DE' },
    { label: 'France', value: 'FR' },
    { label: 'Italy', value: 'IT' },
    { label: 'Spain', value: 'ES' },
    { label: 'Japan', value: 'JP' },
    { label: 'South Korea', value: 'KR' },
    { label: 'China', value: 'CN' },
    { label: 'India', value: 'IN' },
    { label: 'Brazil', value: 'BR' },
    { label: 'Argentina', value: 'AR' },
    { label: 'Mexico', value: 'MX' },
    { label: 'Pakistan', value: 'PK' },
];

export const LOW_CREDITS_THRESHOLD = 10;

export const RolesLabelMap: Record<ProfileRoleLabels, string> = {
    'Brand Admin': 'Admin',
    Manager: 'Manager',
    'Team Member': 'Team Member',
    'View Only': 'View Only',
    'Enterprise Admin': 'Admin',
    'Flagstaff Social Admin': 'Flagstaff Social Admin',
};

export const OTHERS_OPTION = 'Others';

export const industriesOptions = [
    { label: 'Retail & E-Commerce', value: 'Retail & E-Commerce' },
    { label: 'Consumer Goods', value: 'Consumer Goods' },
    { label: 'Hospitality & Travel', value: 'Hospitality & Travel' },
    {
        label: 'Media, Entertainment & Sports',
        value: 'Media, Entertainment & Sports',
    },
    {
        label: 'Restaurants & Food Services',
        value: 'Restaurants & Food Services',
    },
    { label: 'Real Estate', value: 'Real Estate' },
    { label: 'Healthcare & Wellness', value: 'Healthcare & Wellness' },
    { label: 'Education & E-Learning', value: 'Education & E-Learning' },
    { label: 'Nonprofits & Charities', value: 'Nonprofits & Charities' },
    {
        label: 'Financial Services / Fintech',
        value: 'Financial Services / Fintech',
    },
    { label: 'Automotive', value: 'Automotive' },
    { label: 'Events & Conferences', value: 'Events & Conferences' },
    {
        label: 'Technology & SaaS Companies',
        value: 'Technology & SaaS Companies',
    },
    { label: 'Fashion & Beauty', value: 'Fashion & Beauty' },
    {
        label: 'Marketing & Advertising Agencies',
        value: 'Marketing & Advertising Agencies',
    },
    { label: 'Others', value: OTHERS_OPTION },
];
