import { memo } from 'react';

import ListItemStar from '../../../assets/images/svgs/star-list-style.svg';

interface FeaturesCardProps {
    features: Array<string>;
}

const FeaturesCard = ({ features = [] }: Readonly<FeaturesCardProps>) => {
    return (
        <div className="rounded-xl py-3 px-4 bg-white">
            <h6 className="font-semibold text-base text-[#000000DE] tracking-[0.15px]">
                Features
            </h6>
            {Array.isArray(features) && features?.length > 0 ? (
                <div
                    className="
                                        w-full lg:w-3/4 mt-3
                        grid gap-2 
                        grid-cols-1 
                        sm:grid-cols-1 
                        md:grid-cols-2"
                >
                    {features?.map((feature) => (
                        <div
                            key={feature}
                            className="flex items-center gap-2 mb-2"
                        >
                            <img src={ListItemStar} alt="star" />
                            <span className="text-sm text-[#000000DE] leading-[143%] tracking-[0.17px]">
                                {feature}
                            </span>
                        </div>
                    ))}
                </div>
            ) : (
                <p>No Features Available</p>
            )}
        </div>
    );
};

export const MemoizedFeaturesCard = memo(FeaturesCard);
