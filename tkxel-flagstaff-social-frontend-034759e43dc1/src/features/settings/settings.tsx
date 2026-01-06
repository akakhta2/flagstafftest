import { lazy, useCallback, useState } from 'react';

import { useNavigate } from 'react-router-dom';

import { SettingNavItemLabels, settingSideNavItems } from './settings.contants';
import { PagesRoutes } from '../../routes';

const SubscriptionAndPaymentWrapper = lazy(
    () => import('./components/subscriptions-and-payment')
);

const Settings = () => {
    const navigate = useNavigate();

    const [selectedItem, setSelectedItem] = useState<SettingNavItemLabels>(
        SettingNavItemLabels.SUBSCRIPTIONS_AND_PLAN
    );

    const displayView = useCallback(() => {
        if (selectedItem === SettingNavItemLabels.SUBSCRIPTIONS_AND_PLAN) {
            return <SubscriptionAndPaymentWrapper />;
        }
    }, [selectedItem]);

    const handleItemClick = useCallback(
        (item: SettingNavItemLabels) => {
            if (item === SettingNavItemLabels.ACCOUNT_MANAGEMENT) {
                navigate(PagesRoutes.ACCOUNT_MANAGEMENT);
                return;
            }
            setSelectedItem(item);
        },
        [navigate]
    );

    return (
        <div className="flex flex-col md:flex-row gap-2 min-h-[calc(100vh-90px)] relative z-10">
            <div className="w-full md:w-2/12 bg-[#FFFFFFCC] rounded-xl p-4">
                {settingSideNavItems.map((item) => (
                    <button
                        onClick={() => handleItemClick(item)}
                        key={item}
                        className="text-left w-full mb-3"
                    >
                        <h5
                            className={`px-4 py-3 text-base tracking-[0.15px] text-[#00000099] font-medium hover:bg-[#EEEFFA] hover:text-[#545BD1] rounded-lg ${selectedItem === item ? 'bg-[#EEEFFA] text-[#545BD1]' : ''}`}
                        >
                            {item}
                        </h5>
                    </button>
                ))}
            </div>
            {selectedItem &&
                selectedItem !== SettingNavItemLabels.ACCOUNT_MANAGEMENT &&
                displayView()}
        </div>
    );
};

export default Settings;
