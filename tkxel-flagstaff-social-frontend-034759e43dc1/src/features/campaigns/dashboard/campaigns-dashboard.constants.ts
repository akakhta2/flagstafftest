import { CampaignsStatus } from '../campaigns.types';
import { TabLabels } from './campaigns-dashboard.types';

export const TabsLabelMap: Record<string, TabLabels> = {
    [CampaignsStatus.ALL]: TabLabels.ALL,
    [CampaignsStatus.REVIEW]: TabLabels.IN_REVIEW,
    [CampaignsStatus.DRAFT]: TabLabels.IN_DRAFT,
    [CampaignsStatus.PUBLISHED]: TabLabels.PUBLISHED,
    [CampaignsStatus.PROGRESS]: TabLabels.IN_PROGRESS,
    [CampaignsStatus.REVISION]: TabLabels.REVISION_REQUESTED,
    [CampaignsStatus.REJECTED]: TabLabels.REJECTED,
};
