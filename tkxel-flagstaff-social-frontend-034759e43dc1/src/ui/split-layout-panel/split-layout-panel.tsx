import { ReactNode } from "react";

interface SplitLayoutPanelProps {
    leftSide: ReactNode;
    rightSide: ReactNode;
    className?: string;
}

export const SplitLayoutPanel = ({ leftSide, rightSide, className }: Readonly<SplitLayoutPanelProps>) => {
    return (
        <div className={`flex flex-col lg:flex-row min-h-[calc(100vh-90px)] mb-6 overflow-auto gap-6 ${className}`}>
            <div className="grow b basis-0">
                {leftSide}
            </div>
            <div className="grow b basis-0">
                {rightSide}
            </div>
        </div>
    );
};
