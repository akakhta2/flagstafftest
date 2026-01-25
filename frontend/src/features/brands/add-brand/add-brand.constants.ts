import { ComponentType } from 'react';

import { StepItem } from '../../../ui';
import { StepConfigMap } from './add-brand.types';
import {
    BrandDetailsForm,
    InviteTeamMember,
    SocialAccounts,
} from './components';

export const StepsLabels: StepItem[] = [
    {
        label: 'Basic Details',
        id: 'basic-details',
    },
    {
        label: 'Social Accounts',
        id: 'social-accounts',
    },
    {
        label: 'Invite Members',
        id: 'invite-members',
    },
];

export type StepConfig<TId extends keyof StepConfigMap> = {
    id: TId;
    Component: ComponentType<{
        defaultValues?: StepConfigMap[TId];
        onContinue?: (data: StepConfigMap[TId]) => void;
        onBack?: () => void;
        onCancel?: () => void;
        stepsData?: StepConfigMap;
    }>;
};

export const AddBrandsSteps: StepConfig<keyof StepConfigMap>[] = [
    {
        id: 'stepOneData',
        Component: BrandDetailsForm,
    },
    {
        id: 'stepTwoData',
        Component: SocialAccounts,
    },
    {
        id: 'stepThreeData',
        Component: InviteTeamMember,
    },
];
