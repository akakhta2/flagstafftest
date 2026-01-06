import { useNavigate } from 'react-router-dom';

import { ProfileRoleLabels, StorageKeys, useStorage } from '../../shared';
import { AiPoweredCards } from './components';
import { PagesRoutes } from '../../routes';

import CampaignsImage from '../../assets/images/pngs/campaigns-add.png';
import PepsiImage from '../../assets/images/pngs/pepsi.png';
import Ellipse from '../../assets/images/svgs/ellipse.svg';
import { useEffect } from 'react';

const Home = () => {
    const { getItem, removeItem } = useStorage();
    const navigate = useNavigate();
    const name = getItem(StorageKeys.USER_NAME);
    const role = getItem(StorageKeys.USER_ROLE);

    useEffect(() => {
        removeItem(StorageKeys.CONNECTED_ACCOUNT);
        removeItem(StorageKeys.IS_COMING_FROM_ACCOUNT_MANAGEMENT);
    }, [removeItem]);

    return (
        <div className="bg-[#FFFFFF66] rounded-2xl min-h-[calc(100vh-80px)] mb-6 pb-20 relative z-10">
            <div className="px-12 pt-12 pb-6">
                <h1 className="text-[#263238] text-[22px] font-medium leading-[124%] tracking-[0.25px]">
                    Welcome Back, {name}! Ready to create?
                </h1>
                <p className="text-[#4B5565] text-[18px] leading-[160%] tracking-[0.15px]">
                    Get started with Flagstaff Social
                </p>
            </div>
            <div className="bg-[#EDEDED] mx-6 px-[34px] py-12 rounded-[32px] relative z-10 overflow-hidden">
                <img
                    src={Ellipse}
                    alt="radial-image"
                    className="absolute bottom-0 right-0 pointer-events-none z-0 scale-x-[-1]"
                />
                <h3 className="text-[#263238] text-[24px] font-medium leading-[32px] mb-3">
                    Let’s get started with Flagstaff Social{' '}
                </h3>
                <p className="text-[#697586] text-base leading-[100%]">
                    Shape your ideas with{' '}
                    <span className="text-[#545BD1] font-bold">
                        {' '}
                        Flagstaff AI{' '}
                    </span>
                    and make your mark on social media.
                </p>
                <div className="flex flex-wrap gap-4 mt-8">
                    <AiPoweredCards
                        title="Craft Posts in a magical way"
                        actionText={
                            role === ProfileRoleLabels.VIEW_ONLY
                                ? 'View Posts'
                                : 'Create Post'
                        }
                        onClickAction={() => {
                            if (role === ProfileRoleLabels.VIEW_ONLY) {
                                navigate(PagesRoutes.POSTS);
                            } else {
                                navigate(PagesRoutes.CREATE_POST);
                            }
                        }}
                        image={PepsiImage}
                    />
                    <AiPoweredCards
                        title="Create Campaigns in a better way"
                        actionText={
                            role === ProfileRoleLabels.VIEW_ONLY
                                ? 'View Campaigns'
                                : 'Create Campaign'
                        }
                        onClickAction={() => {
                            if (role === ProfileRoleLabels.VIEW_ONLY) {
                                navigate(PagesRoutes.CAMPAIGNS);
                            } else {
                                navigate(PagesRoutes.CREATE_CAMPAIGN);
                            }
                        }}
                        image={CampaignsImage}
                    />
                </div>
            </div>
        </div>
    );
};

export default Home;
