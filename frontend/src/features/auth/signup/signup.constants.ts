import { ComponentType } from 'react';

import {
    Billing,
    SelectPlan,
    SelectProfileType,
    SignupForm,
} from './components';
import { StepConfigMap } from './signup.types';
import { PlanDuration } from '../../../shared';

export type StepConfig<TId extends keyof StepConfigMap> = {
    id: TId;
    Component: ComponentType<{
        defaultValues: StepConfigMap[TId];
        onContinue: (data: StepConfigMap[TId]) => void;
        onBack?: () => void;
        stepsData: StepConfigMap;
    }>;
};

export const signupSteps: StepConfig<keyof StepConfigMap>[] = [
    {
        id: 'stepOneData',
        Component: SignupForm,
    },
    {
        id: 'stepTwoData',
        Component: SelectProfileType,
    },
    {
        id: 'stepThreeData',
        Component: SelectPlan,
    },
    {
        id: 'stepFourData',
        Component: Billing,
    },
];

export const profileTypeOptions = {
    enterprise: {
        label: 'Enterprise',
        description: 'Large companies managing multiple brands and accounts',
        value: 0,
    },
    individual: {
        label: 'Individual',
        description: 'Solo professionals managing single account',
        value: 1,
    },
    brand: {
        label: 'Brand',
        description: 'Manage one brand, many accounts',
        value: 2,
    },
};

export const getPlanDurationText = (
    name: string,
    planDuration: PlanDuration
) => {
    if (name.toLowerCase() === 'trial') return 'for 14 days';
    return planDuration === 'MONTHLY' ? 'per month' : 'per year';
};

export const TAX_PRICE = '0.00';
