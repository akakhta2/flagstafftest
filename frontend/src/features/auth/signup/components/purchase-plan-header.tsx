import BackButton from "../../../../assets/images/svgs/back-button-with-white-bg.svg";

interface PurchasePlanHeaderProps {
    title: string;
    subtitle: string;
    rightSideContent?: React.ReactNode;
    onBack: () => void;
}

export const PurchasePlanHeader = ({ title, subtitle, rightSideContent, onBack }: Readonly<PurchasePlanHeaderProps>) => {
    return (
        <div className="flex flex-wrap justify-between items-center">
            <div className="flex items-center gap-1">
                <div>
                    <button onClick={onBack}>
                        <img src={BackButton} alt="back" className="pt-4" />
                    </button>
                </div>
                <div>
                    <h4 className="text-[#000000DE] text-[22px] font-medium leading-[124%] tracking-[0.25px]">{title}</h4>
                    <h6 className="text-[#00000099] text-sm leading-[143%] tracking-[0.17px]">{subtitle}</h6>
                </div>
            </div>
            <div className="w-full md:w-auto">
                {rightSideContent}
            </div>
        </div>
    );
};
