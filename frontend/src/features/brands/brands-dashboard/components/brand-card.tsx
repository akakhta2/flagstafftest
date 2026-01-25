import { Chips } from '../../../../ui';
import { formatCount } from '../../../../lib';
import { Brand } from '../brands.types';
import { BrandStatus } from '../../brands.types';

import PostIcon from '../../../../assets/images/svgs/posts-nav.svg';
import CampaignsIcon from '../../../../assets/images/svgs/campaigns.svg';
import TeamsIcon from '../../../../assets/images/svgs/teams.svg';
import TwitterIcon from '../../../../assets/images/svgs/twitter.svg';

const getStatusChipsLabel = (status: BrandStatus) => {
    if (!status) return 'Inactive';
    if (status === BrandStatus.Active) return 'Active';
};

const getStatusChipsVarient = (status: BrandStatus) => {
    if (!status) return 'secondary';
    if (status === BrandStatus.Active) return 'success';
};

interface BrandCardProps {
    brand: Brand;
    onCardClick?: (post: Brand) => void;
}

export const BrandCard = ({ brand, onCardClick }: Readonly<BrandCardProps>) => {
    return (
        <button onClick={() => onCardClick?.(brand)}>
            <div className="rounded-xl p-4 bg-white flex flex-col h-full text-left">
                <div className="flex gap-3 justify-between">
                    <div className="min-w-0 space-y-1">
                        <h5 className="text-[18px] leading-4 font-medium text-[#000000DE] tracking-[0.15px]">
                            {brand?.name}
                        </h5>
                        <p
                            className="text-[13px] text-[#00000099] truncate-text"
                            title={brand?.bio}
                        >
                            {brand?.bio}
                        </p>
                    </div>
                    <div className="flex-shrink-0">
                        <Chips
                            value={getStatusChipsLabel(brand?.status)}
                            variant={getStatusChipsVarient(brand?.status)}
                        />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-3 mt-5">
                    <div className="grow basis-0 ">
                        <h5 className="text-[#00000099] text-left text-[10px] tracking-[0.17px] leading-[143%]">
                            <img
                                src={PostIcon}
                                alt="Post icon"
                                className="inline-block w-3 h-3"
                            />{' '}
                            Post Count
                        </h5>
                        <h5 className="text-[#000000DE] text-left text-[10px] tracking-[0.15px] leading-[150%] font-medium">
                            {formatCount(brand?.posts_count ?? 0)}
                        </h5>
                    </div>
                    <div className="grow basis-0">
                        <h5 className="text-[#00000099] text-left text-[10px] tracking-[0.17px] leading-[143%]">
                            <img
                                src={CampaignsIcon}
                                alt="Campaigns icon"
                                className="inline-block w-3 h-3"
                            />{' '}
                            Campaigns
                        </h5>
                        <h5 className="text-[#000000DE] text-left text-[10px] tracking-[0.15px] leading-[150%] font-medium">
                            {formatCount(brand?.campaigns_count ?? 0)}
                        </h5>
                    </div>
                    <div className="grow basis-0 ">
                        <h5 className="text-[#00000099] text-left text-[10px] tracking-[0.17px] leading-[143%]">
                            <img
                                src={TeamsIcon}
                                alt="Members icon"
                                className="inline-block w-3 h-3"
                            />{' '}
                            Members
                        </h5>
                        <h5 className="text-[#000000DE] text-left text-[10px] tracking-[0.15px] leading-[150%] font-medium">
                            {formatCount(brand?.members_count ?? 0)}
                        </h5>
                    </div>
                    <div className="grow basis-0">
                        <h5 className="text-[#00000099] text-left text-[10px] tracking-[0.17px] leading-[143%]">
                            <img
                                src={TwitterIcon}
                                alt="Twitter icon"
                                className="inline-block w-3 h-3"
                            />{' '}
                            Platforms
                        </h5>
                        <h5 className="text-[#000000DE] text-left text-[10px] tracking-[0.15px] leading-[150%] font-medium">
                            {formatCount(
                                brand?.x_connected_accounts_count ?? 0
                            )}
                        </h5>
                    </div>
                </div>
            </div>
        </button>
    );
};
