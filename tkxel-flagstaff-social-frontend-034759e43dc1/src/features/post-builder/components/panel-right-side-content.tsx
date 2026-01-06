import { useState, lazy, Suspense, useCallback } from 'react';

import { useNavigate, useSearchParams } from 'react-router-dom';

import { useCreatePost } from '../providers/post-builder-context';
import { CustomButton, Loader, Message, Modal, Drawer } from '../../../ui';
import { PagesRoutes } from '../../../routes';
import { Version } from '../post-builder.types';
import { TwitterLivePreview } from '.';

import ArrowUpRightIcon from '../../../assets/images/svgs/arrow-up-right.svg';
import PlusIcon from '../../../assets/images/svgs/plus.svg?react';
import CalenderIcon from '../../../assets/images/svgs/calender.svg?react';

const SchedulePicker = lazy(() => import('./schedule-picker'));
const PublishPost = lazy(() => import('./publish-post'));
const VersionsHistory = lazy(() => import('./versions-history-stepper'));
const CancelModalContent = lazy(() => import('./cancel-modal-content'));

export const PanelRightSideContent = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const isComingFromCampaign =
        searchParams.get('isComingFromCampaign') === 'true';

    const {
        selectedAccount,
        selectedResponse,
        setSelectedResponse,
        setShowViewOnlyBanner,
        loading,
    } = useCreatePost();

    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [showVersionHistoryDrawer, setShowVersionHistoryDrawer] =
        useState(false);
    const [showPublishPostModal, setShowPublishPostModal] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);

    const handleOnSchedule = useCallback(() => {
        setShowScheduleModal(true);
        setShowPublishPostModal(false);
    }, [setShowPublishPostModal, setShowScheduleModal]);

    const handleOnRestore = useCallback(
        (version: Version) => {
            setShowVersionHistoryDrawer(false);
            setShowViewOnlyBanner(true);
            const selectedMessage: Message = {
                id: version?.id,
                sender: 'brand',
                version: version.version_number,
                text: version.content,
            };
            setSelectedResponse(selectedMessage);
        },
        [setShowViewOnlyBanner, setSelectedResponse]
    );

    const handleDiscard = useCallback(() => {
        setShowCancelModal(false);
        navigate(`${PagesRoutes.POSTS}`);
    }, [navigate]);

    return (
        <div className="flex flex-col h-full">
            <div className="flex gap-2 mb-6 pr-3">
                <div className="grow">
                    <h4 className="font-medium text-[#263238] text-[22px]">
                        Live Preview
                    </h4>
                    <h6 className="text-[#4B5565] text-sm">
                        The pre-look of your{' '}
                        {selectedAccount?.social_platform.toLowerCase() ===
                        'twitter'
                            ? 'X'
                            : 'Account'}{' '}
                        post in preview
                    </h6>
                </div>
                <div>
                    <button
                        type="button"
                        onClick={() => setShowVersionHistoryDrawer(true)}
                        className="text-sm text-gray-600 hover:text-gray-800 flex items-center gap-1 underline"
                    >
                        View Versions{' '}
                        <img src={ArrowUpRightIcon} alt="arrow up right icon" />
                    </button>
                </div>
            </div>
            {selectedAccount?.social_platform.toLowerCase() === 'twitter' && (
                <TwitterLivePreview />
            )}
            <div className="mt-5 lg:mt-auto flex gap-2">
                <div className="grow">
                    {!isComingFromCampaign && (
                        <CustomButton
                            variant="outlineNoBorder"
                            disabled={loading}
                            className="font-normal"
                            onClick={() => {
                                setShowCancelModal(true);
                            }}
                        >
                            Cancel
                        </CustomButton>
                    )}
                </div>
                <div className="flex gap-3">
                    <CustomButton
                        disabled={
                            !selectedAccount ||
                            !selectedResponse?.text ||
                            loading
                        }
                        prefixIcon={
                            <CalenderIcon className="stroke-[#282828]" />
                        }
                        variant="secondary"
                        className="bg-white text-black"
                        onClick={() => setShowScheduleModal(true)}
                    >
                        Schedule
                    </CustomButton>
                    <CustomButton
                        disabled={
                            !selectedAccount ||
                            !selectedResponse?.text ||
                            loading
                        }
                        prefixIcon={<PlusIcon className="stroke-white" />}
                        onClick={() => setShowPublishPostModal(true)}
                    >
                        Post
                    </CustomButton>
                </div>
            </div>

            <Modal
                isOpen={showScheduleModal}
                onClose={() => setShowScheduleModal(false)}
                title="Select your preferred time"
                className="max-w-[569px]"
                closeOnBackdropClick={false}
            >
                {showScheduleModal && (
                    <Suspense
                        fallback={
                            <div className="p-10">
                                <Loader />
                            </div>
                        }
                    >
                        <SchedulePicker
                            onCancel={() => setShowScheduleModal(false)}
                        />
                    </Suspense>
                )}
            </Modal>

            <Modal
                isOpen={showPublishPostModal}
                onClose={() => setShowPublishPostModal(false)}
                title="Publish Post"
                className="max-w-[469px]"
                closeOnBackdropClick={false}
            >
                {showPublishPostModal && (
                    <Suspense
                        fallback={
                            <div className="p-10">
                                <Loader />
                            </div>
                        }
                    >
                        <PublishPost
                            onCancel={() => setShowPublishPostModal(false)}
                            onSchedule={handleOnSchedule}
                        />
                    </Suspense>
                )}
            </Modal>

            <Modal
                isOpen={showCancelModal}
                onClose={() => setShowCancelModal(false)}
                title="Discard or Save Draft"
                className="max-w-[500px]"
                closeOnBackdropClick={false}
            >
                {showCancelModal && (
                    <Suspense
                        fallback={
                            <div className="p-10">
                                <Loader message="Loading . . ." />
                            </div>
                        }
                    >
                        <CancelModalContent onDiscard={handleDiscard} />
                    </Suspense>
                )}
            </Modal>

            <Drawer
                isOpen={showVersionHistoryDrawer}
                onClose={() => setShowVersionHistoryDrawer(false)}
                title="Version History"
            >
                {showVersionHistoryDrawer && (
                    <Suspense
                        fallback={
                            <div className="p-10">
                                <Loader message="Loading history" />
                            </div>
                        }
                    >
                        <VersionsHistory onRestore={handleOnRestore} />
                    </Suspense>
                )}
            </Drawer>
        </div>
    );
};
