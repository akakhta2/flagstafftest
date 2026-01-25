import { FC, SVGProps } from 'react';

import clsx from 'clsx';

import { useLocation, useNavigate } from 'react-router-dom';

import { PagesRoutes } from '../../../routes';

import Logo from '../../../assets/images/svgs/logo.svg';
import HomeIcon from '../../../assets/images/svgs/home.svg?react';
import UserIcon from '../../../assets/images/svgs/user.svg?react';
import PostsNavIcon from '../../../assets/images/svgs/posts-nav.svg?react';
import SettingIcon from '../../../assets/images/svgs/setting.svg?react';
import CampaignsIcon from '../../../assets/images/svgs/campaigns.svg?react';
import CalenderIcon from '../../../assets/images/svgs/calender.svg?react';
import BrandIcon from '../../../assets/images/svgs/brands.svg?react';

interface MenuItemProps {
    label: string;
    icon: FC<SVGProps<SVGSVGElement>>;
    path: string;
}

const topMenuItems: MenuItemProps[] = [
    { label: 'Home', icon: HomeIcon, path: PagesRoutes.HOME },
    {
        label: 'Team Management',
        icon: UserIcon,
        path: PagesRoutes.TEAM_MANAGEMENT,
    },
    { label: 'Posts', icon: PostsNavIcon, path: PagesRoutes.POSTS },
    { label: 'Campaigns', icon: CampaignsIcon, path: PagesRoutes.CAMPAIGNS },
    { label: 'Scheduler', icon: CalenderIcon, path: PagesRoutes.SCHEDULER },
    { label: 'Brands', icon: BrandIcon, path: PagesRoutes.BRANDS },
];

const bottomMenuItems: MenuItemProps[] = [
    { label: 'Settings', icon: SettingIcon, path: PagesRoutes.SETTINGS },
];

export const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <aside className="w-[72px] flex flex-col items-center pt-4 pb-8 justify-between gap-3 flex-shrink-0 min-w-fit">
            <div className="flex flex-col items-center space-y-3">
                <img src={Logo} alt="Logo" className="w-8 h-8 mb-2" />

                {topMenuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname.includes(item.path);

                    return (
                        <button
                            title={item.label}
                            key={item.label}
                            onClick={() => {
                                navigate(item.path);
                            }}
                            className={clsx(
                                'w-11 h-11 flex items-center justify-center rounded-full transition-colors',
                                isActive
                                    ? 'bg-[#545BD1] text-white'
                                    : 'bg-[#F5F5F5] text-[#263238]'
                            )}
                        >
                            <Icon />
                        </button>
                    );
                })}
            </div>

            {/* Bottom */}
            <div className="flex flex-col items-center space-y-4 z-10">
                {bottomMenuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname.includes(item.path);

                    return (
                        <button
                            title={item.label}
                            key={item.label}
                            onClick={() => {
                                navigate(item.path);
                            }}
                            className={clsx(
                                'w-11 h-11 flex items-center justify-center rounded-full transition-colors',
                                isActive
                                    ? 'bg-[#545BD1] text-white'
                                    : 'bg-[#FFFFFF66] text-[#263238]'
                            )}
                        >
                            <Icon />
                        </button>
                    );
                })}
            </div>
        </aside>
    );
};
