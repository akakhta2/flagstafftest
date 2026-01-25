import { useCallback } from 'react';

import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

import { CustomButton } from '../../../ui';
import { useCreatePost } from '../providers/post-builder-context';
import {
    useAddPostCampaign,
    useCreateTwitterPost,
    useReviseTwitterPost,
    useUpdateCampaignPost,
} from '../api';
import { PagesRoutes } from '../../../routes';
import { QueryKeys } from '../../../shared';
import toastHelper from '../../../lib/tostify.helper';

interface PublishPostProps {
    onCancel: () => void;
    onSchedule: () => void;
}

const PublishPost = ({ onCancel, onSchedule }: Readonly<PublishPostProps>) => {
    const { tweetId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { selectedAccount, selectedResponse, mode } = useCreatePost();

    const campaignId = searchParams.get('campaignId');
    const campaignName = searchParams.get('campaignName');
    const isComingFromCampaign =
        searchParams.get('isComingFromCampaign') === 'true';

    const createPost = useCreateTwitterPost();
    const revisePost = useReviseTwitterPost(Number(tweetId));
    const updateCampaignPost = useUpdateCampaignPost(Number(tweetId));
    const addCampaignPost = useAddPostCampaign();

    const showError = useCallback((err: any, fallback: string) => {
        const msg = err?.response?.data?.detail ?? fallback;
        toastHelper.error(msg);
    }, []);

    const showSuccess = useCallback((msg?: string) => {
        toastHelper.success(msg ?? 'Success');
    }, []);

    const navigateToCampaign = useCallback(() => {
        if (!campaignId || !campaignName) return;
        navigate(
            `${PagesRoutes.CAMPAIGN_DETAIL}/${campaignId}?name=${campaignName}`
        );
    }, [campaignId, campaignName, navigate]);

    const invalidateAll = useCallback(() => {
        queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_POSTS] });
        queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_CAMPAIGNS] });
        queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_POST_BY_ID] });
        queryClient.invalidateQueries({
            queryKey: [QueryKeys.GET_CAMPAIGN_DETAIL],
        });
    }, [queryClient]);

    const postNow = useCallback(() => {
        if (!selectedAccount || !selectedResponse) return;

        if (mode === 'create') {
            if (isComingFromCampaign && campaignId && campaignName) {
                addCampaignPost.mutate(
                    {
                        account_id: selectedAccount.id,
                        campaign_id: Number(campaignId),
                    },
                    {
                        onSuccess: (res) => {
                            showSuccess(res?.message);
                            navigateToCampaign();
                            invalidateAll();
                        },
                        onError: (err) =>
                            showError(err, 'Unable to publish post'),
                    }
                );
            } else {
                createPost.mutate(
                    { account_id: selectedAccount.id },
                    {
                        onSuccess: (res) => {
                            showSuccess(res?.message);
                            invalidateAll();
                            navigate(PagesRoutes.POSTS);
                        },
                        onError: (err) =>
                            showError(err, 'Unable to publish post'),
                    }
                );
            }
            return;
        }

        const updatedPayload = { content: selectedResponse.text };
        if (isComingFromCampaign && campaignId && campaignName) {
            updateCampaignPost.mutate(updatedPayload, {
                onSuccess: (res) => {
                    showSuccess(res?.message);
                    invalidateAll();
                    navigateToCampaign();
                },
                onError: (err) => showError(err, 'Unable to update post'),
            });
        } else {
            revisePost.mutate(updatedPayload, {
                onSuccess: (res) => {
                    showSuccess(res?.message);
                    invalidateAll();
                    navigate(PagesRoutes.POSTS);
                },
                onError: (err) => showError(err, 'Unable to revise post'),
            });
        }
    }, [
        addCampaignPost,
        campaignId,
        campaignName,
        createPost,
        invalidateAll,
        isComingFromCampaign,
        mode,
        navigate,
        navigateToCampaign,
        revisePost,
        selectedAccount,
        selectedResponse,
        showError,
        showSuccess,
        updateCampaignPost,
    ]);

    const isLoading =
        createPost.isPending ||
        revisePost.isPending ||
        updateCampaignPost.isPending ||
        addCampaignPost.isPending;

    return (
        <div>
            <p className="text-sm text-[#4B5565] leading-7 tracking-[0.1px] mb-4">
                Do you want to publish this post now?
            </p>

            <div className="flex gap-3 justify-between items-center mt-5">
                <CustomButton
                    disabled={isLoading}
                    variant="outlineNoBorder"
                    onClick={onCancel}
                    className="text-[#344054]"
                >
                    Cancel
                </CustomButton>
                <div className="flex gap-3 justify-end items-center">
                    <CustomButton
                        variant="outline"
                        disabled={isLoading}
                        onClick={onSchedule}
                        className="text-[#344054]"
                    >
                        Schedule
                    </CustomButton>
                    <CustomButton
                        onClick={() => postNow()}
                        isSubmitting={isLoading}
                    >
                        Post Now
                    </CustomButton>
                </div>
            </div>
        </div>
    );
};

export default PublishPost;
