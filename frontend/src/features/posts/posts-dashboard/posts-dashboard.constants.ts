import { PostStatus } from '../../../shared';
import { TabLabels } from './posts-dashboard.types';

export const TabsLabelMap: Record<PostStatus, TabLabels> = {
    [PostStatus.ALL]: TabLabels.ALL,
    [PostStatus.REVIEW]: TabLabels.IN_REVIEW,
    [PostStatus.DRAFT]: TabLabels.IN_DRAFT,
    [PostStatus.POSTED]: TabLabels.POSTED,
    [PostStatus.SCHEDULED]: TabLabels.SCHEDULED,
    [PostStatus.REVISION]: TabLabels.REVISION_REQUESTED,
    [PostStatus.REJECTED]: TabLabels.REJECTED,
};
