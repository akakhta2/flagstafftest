import React from 'react';

export interface StepItem {
    id: string;
    label: string;
}

interface HorizentalStepperProps {
    steps: StepItem[];
    currentStepIndex: number; // 0-based
}

export const HorizentalStepper = ({
    steps,
    currentStepIndex,
}: Readonly<HorizentalStepperProps>) => {
    return (
        <div className="flex items-center w-full">
            {steps.map((step, index) => {
                const isCompleted = index < currentStepIndex;
                const isActive = index === currentStepIndex;

                return (
                    <React.Fragment key={step.id}>
                        <div className="flex items-center gap-2 shrink-0">
                            <div
                                className={`
                  flex items-center justify-center
                  w-7 h-7 rounded-full text-sm font-medium  text-white
                  ${isCompleted || isActive ? 'bg-[#3C4194]' : 'bg-[#CDD5DF]'}
                `}
                            >
                                {isCompleted ? '✓' : index + 1}
                            </div>

                            <span
                                className={`text-sm whitespace-nowrap text-[13px] ${
                                    isActive || isCompleted
                                        ? 'text-[#000000DE] font-medium'
                                        : 'text-[#00000099]'
                                }`}
                            >
                                {step.label}
                            </span>
                        </div>

                        {/* Connector */}
                        {index !== steps.length - 1 && (
                            <div className="flex-1 min-w-[24px] mx-3">
                                <div className={`h-px w-full bg-[#0000001F]`} />
                            </div>
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
};
