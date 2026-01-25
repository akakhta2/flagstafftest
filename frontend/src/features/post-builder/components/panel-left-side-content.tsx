import {
    lazy,
    Suspense,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import { useQueryClient } from '@tanstack/react-query';

import {
    getPlatformIcon,
    QueryKeys,
    useGetConnectedSocialAccounts,
} from '../../../shared';
import {
    ChatBox,
    ChatBoxRef,
    CreditsEndAlert,
    Loader,
    Message,
    Modal,
    SelectSocialAccount,
} from '../../../ui';
import toastHelper from '../../../lib/tostify.helper';
import MediaUploader, {
    MediaFile,
} from '../../../ui/media-uploader/media-uploader';
import { useCreatePost } from '../providers/post-builder-context';
import {
    useAutoUpdateSession,
    useCreatePrompt,
    useCreateSession,
    useGetSuggestions,
} from '../api';
import { PostBuilderProps } from '../post-builder.types';

import AutoSaveIcon from '../../../assets/images/svgs/auto-save.svg';
import PencilIcon from '../../../assets/images/svgs/pencil.svg';

const EditMessageModalContent = lazy(
    () => import('./edit-message-modal-content')
);

export const PanelLeftSideContent = ({
    initialPost,
    mode = 'create',
}: Readonly<PostBuilderProps>) => {
    const queryClient = useQueryClient();
    const chatRef = useRef<ChatBoxRef>(null);

    const [showEditMessageModal, setShowEditMessageModal] = useState(false);
    const [message, setMessage] = useState<Message>();
    const [suggestionsList, setSuggestionsList] = useState<Array<string>>([]);
    const [shouldShowCreditsErrorModal, setShouldShowCreditsErrorModal] =
        useState(false);

    const {
        data = [],
        isLoading,
        isFetching,
        isError,
        error,
    } = useGetConnectedSocialAccounts();

    const {
        data: suggestions,
        isError: isSuggestionsError,
        error: suggestionsError,
    } = useGetSuggestions({
        enabled: suggestionsList?.length === 0,
    });

    const {
        selectedAccount,
        setSelectedAccount,
        setMediaFiles,
        addMessage,
        setMessages,
        setSelectedResponse,
        mediaFiles,
        selectedResponse,
        setPostSessionId,
        messages,
        showViewOnlyBanner,
        shouldRestoreVersion,
        setLoading,
    } = useCreatePost();

    const { mutate: mutateSession, isPending } = useCreateSession();
    const { mutateAsync: createPrompt } = useCreatePrompt();
    const {
        isPending: isUpdateSessionPending,
        isError: isUpdateError,
        error: updateError,
    } = useAutoUpdateSession();

    const handleAccountChange = useCallback(
        (selectedAccountId: number) => {
            const acc =
                data.find((account) => account.id === selectedAccountId) ??
                null;
            setSelectedAccount(acc);
        },
        [data, setSelectedAccount]
    );

    const handleVersionSelect = (versionId: string | number) => {
        chatRef.current?.scrollToMessage(versionId);
    };

    const handleEditMessage = useCallback((message: Message) => {
        setShowEditMessageModal(true);
        setMessage(message);
    }, []);

    const handlePrompt = useCallback(
        async (message: Message) => {
            try {
                addMessage(message);

                const response = await createPrompt({ prompt: message.text });

                const newMessage: Message = {
                    id: response.version_id,
                    text: response.mock_response,
                    sender: 'brand',
                    version: response.version_number,
                };

                addMessage(newMessage);
                setSelectedResponse(newMessage);
                queryClient.invalidateQueries({
                    queryKey: [QueryKeys.GET_VERSION_HISTORY],
                });
                queryClient.invalidateQueries({
                    queryKey: [QueryKeys.GET_CREDITS_DETAIL],
                });
                return newMessage;
            } catch (err: any) {
                const detail =
                    err?.response?.data?.detail ??
                    'Unable to get AI response, please try again.';
                if (
                    detail === `You've reached the limit for ai content credit.`
                ) {
                    setShouldShowCreditsErrorModal(true);
                } else {
                    toastHelper.error(detail);
                    setShouldShowCreditsErrorModal(false);
                }
                throw err;
            }
        },
        [addMessage, createPrompt, queryClient, setSelectedResponse]
    );

    const parsedSuggestions = useMemo(() => {
        if (!suggestions) return [];
        return suggestions
            .split(/- Post \d+:/)
            .map((str) => str.trim())
            .filter((str) => str.length > 0);
    }, [suggestions]);

    useEffect(() => {
        if (isError && error) {
            toastHelper.error(
                error?.response?.data?.detail ?? 'Unable to get accounts'
            );
        }
    }, [isError, error]);

    useEffect(() => {
        if (isSuggestionsError && suggestionsError) {
            toastHelper.error(
                suggestionsError?.response?.data?.detail ??
                    'Unable to get suggestions'
            );
        }
    }, [isSuggestionsError, suggestionsError]);

    useEffect(() => {
        if (isUpdateError && updateError) {
            toastHelper.error(
                updateError?.response?.data?.detail ??
                    'Unable to update session'
            );
        }
    }, [isUpdateError, updateError]);

    useEffect(() => {
        if (mode === 'edit' && initialPost) {
            const acc =
                data.find((account) => account.id === initialPost.account_id) ??
                null;
            setPostSessionId(initialPost.session_id);
            setSelectedAccount(acc);
            if (
                initialPost?.media_files &&
                Array.isArray(initialPost.media_files) &&
                initialPost.media_files.length > 0
            ) {
                const mediaFiles = initialPost.media_files.map((mediaFile) => {
                    return {
                        id: mediaFile?.file?.name,
                        file: mediaFile?.file,
                        url: mediaFile?.url,
                    };
                });
                setMediaFiles(mediaFiles);
            } else {
                setMediaFiles([]);
            }
            if (initialPost?.prompt_history?.length > 0) {
                const sortedPrompts = [...initialPost.prompt_history].sort(
                    (a, b) => a.version_id - b.version_id
                );
                const formatted = sortedPrompts.flatMap((p) => [
                    {
                        text: p.prompt,
                        sender: 'user' as const,
                    },
                    {
                        id: p.version_id,
                        text: p.response,
                        sender: 'brand' as const,
                        version: p.version_number,
                    },
                ]);
                setMessages(formatted);
            } else {
                setMessages([]);
            }
            if (initialPost?.selected_response) {
                const selectedResponse: Message = {
                    id: initialPost.selected_response.version_id,
                    text: initialPost.selected_response.response,
                    sender: 'brand' as const,
                    version: initialPost.selected_response.version_number,
                };
                setSelectedResponse(selectedResponse);
            } else {
                setSelectedResponse(null);
            }
        } else if (mode === 'create') {
            mutateSession(
                {},
                {
                    onSuccess: (response) => {
                        setPostSessionId(response.session_id);
                    },
                    onError: (err) => {
                        const detail =
                            err.response?.data?.detail ??
                            'Unable to create session';
                        toastHelper.error(detail);
                    },
                }
            );
        }
    }, [
        mode,
        initialPost,
        mutateSession,
        setSelectedAccount,
        setMediaFiles,
        setPostSessionId,
        setSelectedResponse,
        data,
        setMessages,
    ]);

    useEffect(() => {
        if (selectedResponse && shouldRestoreVersion) {
            const timer = setTimeout(() => {
                handleVersionSelect(selectedResponse.version);
            }, 150);
            return () => clearTimeout(timer);
        }
    }, [selectedResponse, shouldRestoreVersion]);

    useEffect(() => {
        setSuggestionsList(parsedSuggestions);
    }, [parsedSuggestions]);

    useEffect(() => {
        setLoading(isUpdateSessionPending);
    }, [isUpdateSessionPending, setLoading]);

    if (isPending) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader message="Creating Session" />
            </div>
        );
    }

    return (
        <>
            <div className="bg-[#FFFFFF99] rounded-3xl p-6 md:min-h-[calc(100vh-80px)]">
                <div className="flex gap-2 justify-between items-center">
                    <div className="flex-grow">
                        <h4 className="font-medium text-[#263238] text-[22px]">
                            Post Playground
                        </h4>
                    </div>
                    {isUpdateSessionPending && (
                        <div className="flex gap-1 justify-end items-center flex-grow">
                            <img
                                src={AutoSaveIcon}
                                alt="auto save"
                                className="w-3 h-3"
                            />
                            <p className="font-medium text-sm text-[#263238]">
                                Auto Saving
                            </p>
                        </div>
                    )}
                </div>

                <h6 className="text-[#4B5565] text-sm">
                    Create. Tweak. Publish. Let AI craft your perfect post in
                    the Playground.
                </h6>

                <div className="mt-4">
                    <h6 className="text-sm leading-5 text-[#263238] font-medium mb-[6px]">
                        Social Accounts
                    </h6>
                    <SelectSocialAccount
                        options={data.map((account) => ({
                            label: account.account_holder_name,
                            value: account.id,
                            imageUrl: getPlatformIcon(account.social_platform),
                            imageAlt: account.social_platform,
                            socialAccountUserName: account.social_username,
                        }))}
                        value={selectedAccount?.id ?? ''}
                        onChange={(val) => handleAccountChange(Number(val))}
                        placeholder="Choose an account"
                        isLoading={isLoading || isFetching}
                        disabled={isUpdateSessionPending}
                    />
                </div>

                <div className="mt-4">
                    <MediaUploader
                        onChange={(files: MediaFile[]) => setMediaFiles(files)}
                        mediaFiles={mediaFiles}
                        disabled={isUpdateSessionPending}
                    />
                </div>

                <div className="mt-4 relative z-10">
                    <ChatBox
                        ref={chatRef}
                        messages={messages}
                        onUserMessage={handlePrompt}
                        onUseResponse={(msg) => setSelectedResponse(msg)}
                        selectedResponse={selectedResponse}
                        onEditMessage={handleEditMessage}
                        shouldViewOnly={showViewOnlyBanner || !selectedAccount}
                        suggestions={suggestionsList ?? []}
                    />
                </div>
                {showEditMessageModal && message && !showViewOnlyBanner && (
                    <Modal
                        isOpen={showEditMessageModal && !!message}
                        onClose={() => {
                            setShowEditMessageModal(false);
                        }}
                        title="Edit Caption"
                        className="max-w-[469px]"
                        icon={PencilIcon}
                        closeOnBackdropClick={false}
                    >
                        <Suspense
                            fallback={
                                <div className="p-10">
                                    <Loader message="Loading Message" />
                                </div>
                            }
                        >
                            <EditMessageModalContent
                                message={message}
                                close={() => setShowEditMessageModal(false)}
                            />
                        </Suspense>
                    </Modal>
                )}
            </div>
            {shouldShowCreditsErrorModal && (
                <Modal
                    isOpen={shouldShowCreditsErrorModal}
                    onClose={() => setShouldShowCreditsErrorModal(false)}
                    title="Out of Credits"
                    className="w-[427px]"
                >
                    <CreditsEndAlert
                        onAction={() => {
                            setShouldShowCreditsErrorModal(false);
                        }}
                    />
                </Modal>
            )}
        </>
    );
};
