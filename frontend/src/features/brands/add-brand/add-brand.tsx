import { useCallback, useState } from 'react';

import { HorizentalStepper } from '../../../ui';
import { AddBrandsSteps, StepsLabels } from './add-brand.constants';
import { StepConfigMap } from './add-brand.types';
import { useNavigate } from 'react-router-dom';
import { PagesRoutes } from '../../../routes';

const AddBrand = () => {
    const navigate = useNavigate();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [stepsData, setStepsData] = useState<StepConfigMap>({
        stepOneData: {
            brand_name: '',
            industry: '',
            bio: '',
        },
        stepTwoData: {},
        stepThreeData: {
            email: '',
            role: '',
            brand_id: undefined,
        },
    });

    const handleNext = (data: StepConfigMap[typeof id]) => {
        setStepsData((prev) => ({
            ...prev,
            [id]: data,
        }));

        if (currentIndex < AddBrandsSteps.length - 1) {
            setCurrentIndex((prev) => prev + 1);
        }
    };

    const handleBack = () => {
        if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
    };

    const handleCancel = useCallback(() => {
        navigate(PagesRoutes.BRANDS);
    }, [navigate]);

    const { Component, id } = AddBrandsSteps[currentIndex];

    return (
        <div className="bg-[#FFFFFFCC] rounded-2xl p-6 min-h-[calc(100vh-90px)] mb-6 pb-20 relative z-10 overflow-auto">
            <div className="mb-4">
                <h1 className="font-medium text-[#263238] text-[22px]">
                    Add Brand
                </h1>
                <p className="text-[#4B5565] text-sm tracking-[0.15px]">
                    Add basic detail, pick social platform and invite members.
                </p>
            </div>
            <div className="flex flex-col mt-12 space-y-6 gap-6 w-full md:max-w-fit mx-auto">
                <div className="hidden md:block">
                    <HorizentalStepper
                        steps={StepsLabels}
                        currentStepIndex={currentIndex}
                    />
                </div>
                <div>
                    <Component
                        defaultValues={stepsData[id]}
                        onContinue={handleNext}
                        onBack={currentIndex > 0 ? handleBack : undefined}
                        onCancel={handleCancel}
                        stepsData={stepsData}
                    />
                </div>
            </div>
        </div>
    );
};

export default AddBrand;
