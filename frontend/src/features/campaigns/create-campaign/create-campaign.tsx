import { useEffect } from 'react';

import { CampaignBuilder } from '../campaign-builder';

import { useGetConnectedSocialAccounts } from '../../../shared';
import { SocialAccountService } from '../../../services';
import { ConnectSocialAccountsModal, Loader } from '../../../ui';
import { CampaignProvider } from '../providers/campaign-builder-context';
import toastHelper from '../../../lib/tostify.helper';

const CreateCampaign = () => {
    const {
        data = [],
        isLoading,
        error,
        isError,
        isFetching,
    } = useGetConnectedSocialAccounts();

    useEffect(() => {
        if (isError && error) {
            const detail =
                error?.response?.data?.detail ??
                'Unable to get Connected Social Accounts';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    useEffect(() => {
        if (
            !isLoading &&
            !isFetching &&
            Array.isArray(data) &&
            data.length > 0
        ) {
            const connectedAccount = SocialAccountService.getSelectedAccount();
            if (!connectedAccount) {
                SocialAccountService.setSelectedAccount(data[0]);
            }
        }
    }, [data, isLoading, isFetching]);

    if (isLoading || isFetching) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader />
            </div>
        );
    }

    if (Array.isArray(data) && data.length === 0) {
        return <ConnectSocialAccountsModal />;
    }

    return (
        <CampaignProvider>
            <CampaignBuilder />
        </CampaignProvider>
    );
};

export default CreateCampaign;
