import React from 'react';

export interface Step {
    id: string | number;
    label?: string | number;
    content: React.ReactNode;
}

interface StepperProps {
    steps: Step[];
    showConnector?: boolean;
}

export const Stepper = ({
    steps,
    showConnector = true,
}: Readonly<StepperProps>) => {
    return (
        <div className="flex flex-col gap-4 relative">
            {steps.map((step, index) => (
                <div key={step.id} className="relative pl-6">
                    {/* Connector line */}
                    {showConnector && index !== steps.length - 1 && (
                        <div className="absolute left-4 top-5 w-[1px] h-full bg-[#EEEEEE]" />
                    )}

                    {/* Step badge */}
                    {step.label && (
                        <div className="absolute left-0 top-1 bg-[#F8FAFC] text[#2E3273] text-[10px] font-semibold px-2 py-0.5 rounded-full">
                            {step.label}
                        </div>
                    )}

                    {/* Step content */}
                    <div>{step.content}</div>
                </div>
            ))}
        </div>
    );
};
