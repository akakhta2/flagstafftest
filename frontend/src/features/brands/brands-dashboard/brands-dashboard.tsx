import { EmptyState } from '../../../ui';

import BuildingIcon from '../../../assets/images/svgs/building.svg';
import { useNavigate } from 'react-router-dom';
import { PagesRoutes } from '../../../routes';
import { BrandCard } from './components';
import { BrandStatus } from '../brands.types';

const BrandsDashboard = () => {
    const navigate = useNavigate();

    const shouldShowEmptyState = true;

    return (
        <div className="bg-[#FFFFFFCC] rounded-2xl p-6 min-h-[calc(100vh-90px)] mb-6 pb-20 relative z-10 overflow-auto">
            <div className="mb-4">
                <h1 className="font-medium text-[#263238] text-[22px]">
                    Brands Management
                </h1>
                <p className="text-[#4B5565] text-sm tracking-[0.15px]">
                    All your brands at one place create new or update others
                </p>
            </div>
            {shouldShowEmptyState ? (
                <div className="mt-5">
                    <EmptyState
                        title="Add Brands"
                        description="Start by adding your first brand."
                        buttonText="Add your first Brand"
                        icon={BuildingIcon}
                        onButtonClick={() => navigate(PagesRoutes.ADD_BRAND)}
                        linesColor="dfdede"
                        shouldShowButton={true}
                    />
                </div>
            ) : (
                <div
                    className="
                        grid gap-4 
                        grid-cols-1 
                        sm:grid-cols-1 
                        md:grid-cols-2 
                        lg:grid-cols-3
                        xl:grid-cols-4
                        items-stretch"
                >
                    <BrandCard
                        brand={{
                            id: 1,
                            name: 'Flagstaff Social',
                            bio: 'Flagstaff Social is a social media management platform that helps businesses and brands manage their social media presence, engage with their audience, and grow their brand.',
                            status: BrandStatus.Active,
                            posts_count: 10,
                            campaigns_count: 5,
                            members_count: 10,
                            x_connected_accounts_count: 10,
                        }}
                    />
                </div>
            )}
        </div>
    );
};

export default BrandsDashboard;
