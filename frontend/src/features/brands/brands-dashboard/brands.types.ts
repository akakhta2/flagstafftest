import { BrandStatus } from '../brands.types';

export interface Brand {
    id: number;
    name: string;
    bio: string;
    status: BrandStatus;
    posts_count: number;
    campaigns_count: number;
    members_count: number;
    x_connected_accounts_count: number;
}
