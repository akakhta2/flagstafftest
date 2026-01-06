import { useNavigate } from 'react-router-dom';

import { PagesRoutes } from '../../routes';
import { CustomButton } from '..';

import ConnectSocialAccount from '../../assets/images/pngs/connect-social-account.png';

export const ConnectSocialAccountsModal = () => {
    const navigate = useNavigate();

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/5 backdrop-blur-sm" />

            <div
                className="relative bg-white rounded-xl max-w-[469px] overflow-hidden"
                role="dialog"
                aria-modal="true"
            >
                <img
                    src={ConnectSocialAccount}
                    alt="Connect Social Account"
                    className="pointer-events-none"
                />
                <div className="py-3 px-4 space-y-2">
                    <h4 className="text-[#282828] text-[18px] font-medium leading-[160%] tracking-[0.15px]">
                        Connect Social Account
                    </h4>
                    <p className="text-[#475467] text-[13px] leading-[143%] tracking-[0.17px] pb-5">
                        Link your social account so Flagstaff Social can analyze
                        your content and audience to suggest smarter posts,
                        captions, and trends.
                    </p>
                    <div className="px-2">
                        <CustomButton
                            className="w-full"
                            onClick={() =>
                                navigate(PagesRoutes.ACCOUNT_MANAGEMENT)
                            }
                        >
                            Connect Social Account
                        </CustomButton>
                    </div>
                </div>
            </div>
        </div>
    );
};
