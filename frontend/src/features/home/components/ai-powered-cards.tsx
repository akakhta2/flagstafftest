import Stars from '../../../assets/images/svgs/stars.svg';
import ArrowRightBlue from '../../../assets/images/svgs/arrow-right-blue.svg';

interface AiPoweredCardsProps {
    title: string;
    actionText: string;
    onClickAction: () => void;
    image: string;
}

export const AiPoweredCards = ({ title, actionText, onClickAction, image }: Readonly<AiPoweredCardsProps>) => {
    return (
        <div className="rounded-xl flex flex-col bg-[#FFFFFF80] grow md:grow-0">
            <div className="p-6">
                <span className="w-fit text-xs text-white rounded-full bg-[linear-gradient(to_right,#3944FF,#A448F9)] px-2 py-1">
                    <img src={Stars} alt="stars" className="mr-[2px] -mt-[3px] inline" /> {''}
                    AI Powered
                </span>
                <h3 className="mt-3 mb-1 text-base leading-6 text-[#263238]">{title}</h3>
                <button onClick={onClickAction}>
                    <span className="w-fit text-sm text-[#545BD1]">{actionText}
                        <img src={ArrowRightBlue} alt="arrow-right-blue" className="ml-2 inline" />
                    </span>
                </button>
            </div>
            <div className="relative min-h-[280px] w-full md:min-w-[420px] overflow-hidden group">
                <img src={image} alt="add-image" className="pointer-events-none absolute top-5 -right-5 transition-transform duration-700 ease-out group-hover:translate-x-[-20px] group-hover:translate-y-[-10px]" />
            </div>
        </div>
    );
};
