import { useEffect, useState } from 'react';

import { OnboardingLayout } from '../../../layouts';
import { StepConfigMap } from './signup.types';
import { PlanDuration, StorageKeys, useStorage } from '../../../shared';
import { signupSteps } from './signup.constants';

const Signup = () => {
    const { getItem } = useStorage();
    const [step, setStep] = useState(0);
    const userInfo = getItem(StorageKeys.USER_DETAIL);

    const [stepsData, setStepsData] = useState<StepConfigMap>({
        stepOneData: {
            name: userInfo?.name ?? '',
            email: userInfo?.email ?? '',
            password1: '',
            password2: '',
            isTermsAccepted: false,
        },
        stepTwoData: {
            profileType: undefined,
            brandName: '',
            industry: '',
            custom_industry: '',
            timeZone: '',
            goals: [],
            description: '',
            custom_goal: '',
        },
        stepThreeData: {
            selectedDuration: PlanDuration.MONTHLY,
            plan: {
                plan_id: undefined,
                name: undefined,
                planDescription: '',
                pricePerMonth: '',
                pricePerYear: '',
                featuresDescription: '',
                features: [],
            },
        },
        stepFourData: {
            cardHolderName: '',
            country: '',
        },
    });

    const { Component, id } = signupSteps[step];

    const handleNext = (data: StepConfigMap[typeof id]) => {
        setStepsData((prev) => ({
            ...prev,
            [id]: data,
        }));

        if (step < signupSteps.length - 1) {
            setStep((prev) => prev + 1);
        }
    };

    const handleBack = () => {
        if (step > 0) setStep((prev) => prev - 1);
    };

    useEffect(() => {
        const token = getItem(StorageKeys.TOKEN);
        if (token) {
            setStep(1);
        }
    }, [getItem]);

    return (
        <OnboardingLayout>
            <Component
                defaultValues={stepsData[id]}
                onContinue={handleNext}
                onBack={step > 0 ? handleBack : undefined}
                stepsData={stepsData}
            />
        </OnboardingLayout>
    );
};

export default Signup;
