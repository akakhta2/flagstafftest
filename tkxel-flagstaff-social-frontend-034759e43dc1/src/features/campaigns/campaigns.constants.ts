import { CampaignsStatus } from './campaigns.types';

export const CampaignStatusLabelMap: Record<CampaignsStatus, string> = {
    draft: 'In Draft',
    review: 'In Review',
    published: 'Published',
    progress: 'In Progress',
    rejected: 'Rejected',
    revision: 'Revision Requested',
    scheduled: 'Scheduled',
    all: 'All',
    paused: 'Paused',
} as const;

export const getStatusChipsLabel = (status: CampaignsStatus) => {
    return CampaignStatusLabelMap[status];
};

export const getStatusChipsVarient = (status: CampaignsStatus) => {
    switch (status) {
        case CampaignsStatus.PUBLISHED:
            return 'success';
        case CampaignsStatus.PROGRESS:
        case CampaignsStatus.SCHEDULED:
            return 'primary';
        case CampaignsStatus.REVISION:
        case CampaignsStatus.REVIEW:
            return 'warning';
        case CampaignsStatus.DRAFT:
        case CampaignsStatus.PAUSED:
            return 'in_draft';
        case CampaignsStatus.REJECTED:
            return 'danger';
        default:
            return 'secondary';
    }
};
