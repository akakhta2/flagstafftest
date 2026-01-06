import { useCallback } from 'react';

import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import { CustomButton } from '../../../ui';
import { useCreateDraft } from '../api';
import { QueryKeys } from '../../../shared';
import { PagesRoutes } from '../../../routes';
import { useCreatePost } from '../providers/post-builder-context';
import toastHelper from '../../../lib/tostify.helper';

interface CancelModalContentProps {
    onDiscard: () => void;
}

const CancelModalContent = ({
    onDiscard,
}: Readonly<CancelModalContentProps>) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { selectedAccount, selectedResponse } = useCreatePost();

    const { mutate: mutateDraft, isPending } = useCreateDraft();

    const handleSaveAsDraft = useCallback(() => {
        mutateDraft(
            {
                account_id: selectedAccount?.id,
            },
            {
                onSuccess: () => {
                    queryClient.invalidateQueries({
                        queryKey: [QueryKeys.GET_POSTS],
                    });
                    navigate(`${PagesRoutes.POSTS}`);
                    toastHelper.success('Post saved as draft successfully!');
                    onDiscard?.();
                },
                onError: (error) => {
                    const detail =
                        error?.response?.data?.detail ??
                        'Unable to save draft, please try again.';
                    toastHelper.error(detail);
                },
            }
        );
    }, [mutateDraft, navigate, onDiscard, queryClient, selectedAccount?.id]);

    return (
        <div>
            <p className="text-sm text-[#4B5565] leading-7 tracking-[0.1px] mb-4">
                You are about to leave this post, save it as a draft or discard
                your changes?
            </p>

            <div className="flex gap-3 justify-end items-center mt-5">
                <CustomButton
                    variant="outlineNoBorder"
                    onClick={onDiscard}
                    className="text-[#344054]"
                    disabled={isPending}
                >
                    Discard
                </CustomButton>
                <CustomButton
                    isSubmitting={isPending}
                    disabled={
                        isPending ||
                        !selectedAccount?.id ||
                        !selectedResponse?.text
                    }
                    onClick={handleSaveAsDraft}
                >
                    Save as Draft
                </CustomButton>
            </div>
        </div>
    );
};

export default CancelModalContent;
