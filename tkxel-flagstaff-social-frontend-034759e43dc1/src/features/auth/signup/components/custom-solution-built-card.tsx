import { CustomButton } from "../../../../ui";

export const CustomSolutionBuiltCard = () => {
    return (
        <div className="flex items-center justify-between p-4 rounded-xl bg-[linear-gradient(to_right,#FFFFFF,#E8E9FF)]">
            <div>
                <h3 className="text-[18px] text-[#000000DE] font-medium leading-[160%] tracking-[0.15px]">Custom solutions built for your scale</h3>
                <h6 className="text-sm text-[#00000099] leading-[143%] tracking-[0.17px]">Custom solutions built for your scale. Backed by priority support and enterprise-grade reliability</h6>
            </div>
            <div>
                <CustomButton variant="primary">Talk to a Speicalist</CustomButton>
            </div>
        </div>
    );
};
