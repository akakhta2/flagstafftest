interface SwitchProps {
    label?: string;
    checkedState: boolean;
    onChangeState: (checked: boolean) => void;
}

export const Switch = ({ checkedState, onChangeState, label }: SwitchProps) => {
    return (
        <label className="inline-flex items-center me-5 cursor-pointer">
            {label && (
                <span className="select-none ms-3 text-sm font-medium text-heading mr-2">
                    {label}
                </span>
            )}
            <input
                id={`switch-${label}`}
                type="checkbox"
                value=""
                className="sr-only peer"
                checked={checkedState}
                onChange={() => onChangeState(!checkedState)}
            />
            <div className="relative w-9 h-[14px] bg-slate-400 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:bg-[#2E7D32] after:content-[''] after:absolute after:top-[-3px] after:start-[0px] after:shadow-md after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#94BB96] dark:peer-checked:bg-[#94BB96]"></div>
        </label>
    );
};
