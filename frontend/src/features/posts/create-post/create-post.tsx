import { useEffect } from 'react';

import { ConnectSocialAccountsModal, Loader } from '../../../ui';
import { SocialAccountService } from '../../../services';
import { useGetConnectedSocialAccounts } from '../../../shared';
import { CreatePostProvider } from '../../post-builder/providers/post-builder-context';
import { PostBuilder } from '../../post-builder';
import toastHelper from '../../../lib/tostify.helper';

const CreatePost = () => {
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
        <CreatePostProvider>
            <PostBuilder />
        </CreatePostProvider>
    );
};

export default CreatePost;
