import { ReactNode } from "react";

import CirclesBackground from "../../assets/images/svgs/circles-bg.svg?react";
import { CustomButton } from "../../ui";

interface EmptyStateProps {
    title: string;
    description: string;
    buttonText: string;
    icon: string;
    onButtonClick: () => void;
    shouldShowButton: boolean;
    linesColor?: string;
    buttonPrefix?: ReactNode;
}

export const EmptyState = ({ title, description, buttonText, icon, onButtonClick, shouldShowButton, buttonPrefix, linesColor = "EAECF0" }: Readonly<EmptyStateProps>) => {
    return (
        <div className="relative flex flex-1 items-center justify-center w-full h-full">
            <CirclesBackground className="absolute pointer-events-none z-0 opacity-60 top-0 w-full" style={{ color: linesColor }} />
            <div className="text-center z-10 absolute top-56">
                <img src={icon} alt="empty-state-icon" className="mx-auto pb-4" />
                <h2 className="text-[18px] font-medium text-[#263238] leading-[160%] tracking-[0.15px]">{title}</h2>
                <p className="text-sm text-[#4B5565] leading-[143%] tracking-[0.17px]">{description}</p>
                {
                    shouldShowButton && (
                        <CustomButton prefixIcon={buttonPrefix} className="mt-6" onClick={() => onButtonClick()}>{buttonText}</CustomButton>
                    )
                }
            </div>
        </div>
    );
};
