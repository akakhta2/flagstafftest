import { useEffect } from 'react';

import { useParams } from 'react-router-dom';

import { Loader } from '../../../ui';
import { useGetCampaignDetail } from './api';
import { MemoPosts, MemoSidebar } from './components';
import toastHelper from '../../../lib/tostify.helper';

const CampaignDetail = () => {
    const { id } = useParams();

    const { data, isLoading, isError, error, isFetching } =
        useGetCampaignDetail(Number(id));

    useEffect(() => {
        if (isError) {
            const detail =
                error?.response?.data?.detail ??
                'Unable to get campaign details';
            toastHelper.error(detail);
        }
    }, [isError, error]);

    if (isLoading || isFetching) {
        return <Loader message="Loading campaign details" />;
    }

    if (!data) return null;

    return (
        <div className="bg-[#FFFFFF66] rounded-3xl p-4">
            <div className="flex gap-4 lg:flex-row flex-col lg:h-[calc(100vh-120px)]">
                <MemoSidebar data={data} />
                <MemoPosts
                    posts={data.posts}
                    totalPostsCount={data.posts?.length ?? 0}
                    campaignId={data.campaign_id}
                    name={data.campaign_name}
                    campaignStatus={data?.campaign_status}
                />
            </div>
        </div>
    );
};

export default CampaignDetail;
