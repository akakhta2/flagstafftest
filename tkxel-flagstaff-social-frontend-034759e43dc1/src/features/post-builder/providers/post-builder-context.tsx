import {
    createContext,
    useContext,
    useState,
    useMemo,
    ReactNode,
    useCallback,
    useEffect,
} from 'react';

import { SocialAccountService } from '../../../services';
import { ConnectedSocialAccount } from '../../../shared';
import { Message } from '../../../ui';
import { PostBuilderMode } from '../post-builder.types';

export interface MediaFile {
    id: string;
    file: File;
    url: string;
}

interface CreatePostContextType {
    postSessionId: number | null;
    setPostSessionId: (id: number | null) => void;

    selectedAccount: ConnectedSocialAccount | null;
    setSelectedAccount: (acc: ConnectedSocialAccount | null) => void;

    mediaFiles: MediaFile[];
    setMediaFiles: (files: MediaFile[]) => void;

    messages: Message[];
    setMessages: (msgs: Message[]) => void;
    addMessage: (msg: Message) => void;

    selectedResponse: Message | null;
    setSelectedResponse: (msg: Message | null) => void;

    setScheduleDate: (date: string | undefined) => void;
    scheduleDateState: string | undefined;

    shouldRestoreVersion: boolean;
    setShouldRestoreVersion: (shouldRestore: boolean) => void;

    showViewOnlyBanner: boolean;
    setShowViewOnlyBanner: (showViewOnlyBanner: boolean) => void;

    mode: PostBuilderMode;
    setMode: (mode: PostBuilderMode) => void;

    loading: boolean;
    setLoading: (loading: boolean) => void;
}

const PostBuilderContext = createContext<CreatePostContextType | undefined>(
    undefined
);

export const CreatePostProvider = ({ children }: { children: ReactNode }) => {
    const [postSessionIdState, setPostSessionIdState] = useState<number | null>(
        null
    );
    const [shouldRestore, setShouldRestore] = useState(false);
    const [showRestoreBanner, setShowRestoreBanner] = useState(false);
    const [loadingState, setLoadingState] = useState(false);
    const [selectedAccountState, setSelectedAccountState] =
        useState<ConnectedSocialAccount | null>(
            SocialAccountService.getSelectedAccount()
        );
    const [mediaFilesState, setMediaFilesState] = useState<MediaFile[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [modeState, setModeState] = useState<PostBuilderMode>('create');
    const [selectedResponseState, setSelectedResponseState] =
        useState<Message | null>(null);
    const [scheduleDateState, setScheduleDateState] = useState<string>(undefined);

    const addMessage = useCallback((msg: Message) => {
        setMessages((prev) => [...prev, msg]);
    }, []);

    const setSelectedAccount = useCallback(
        (acc: ConnectedSocialAccount | null) => {
            SocialAccountService.setSelectedAccount(acc);
            setSelectedAccountState(acc);
        },
        []
    );

    const setShouldRestoreVersion = useCallback((isViewOnlyMode: boolean) => {
        setShouldRestore(isViewOnlyMode);
    }, []);

    const setShowViewOnlyBanner = useCallback((shouldShowBanner: boolean) => {
        setShowRestoreBanner(shouldShowBanner);
    }, []);

    const setMediaFiles = useCallback((files: MediaFile[]) => {
        setMediaFilesState(files);
    }, []);

    const setPostSessionId = useCallback((id: number | null) => {
        setPostSessionIdState(id);
    }, []);

    const setScheduleDate = useCallback((acc: string | undefined) => {
        setScheduleDateState(acc);
    }, []);

    const setSelectedResponse = useCallback((msg: Message | null) => {
        setSelectedResponseState(msg);
    }, []);

    const setMode = useCallback((mode: PostBuilderMode) => {
        setModeState(mode);
    }, []);

    const setLoading = useCallback((loading: boolean) => {
        setLoadingState(loading);
    }, []);

    useEffect(() => {
        setSelectedAccountState(SocialAccountService.getSelectedAccount());
    }, []);

    const value = useMemo(
        () => ({
            postSessionId: postSessionIdState,
            setPostSessionId,
            selectedAccount: selectedAccountState,
            setSelectedAccount,
            mediaFiles: mediaFilesState,
            setMediaFiles,
            messages,
            setMessages,
            addMessage,
            selectedResponse: selectedResponseState,
            setSelectedResponse,
            setScheduleDate,
            scheduleDateState,
            shouldRestoreVersion: shouldRestore,
            setShouldRestoreVersion,
            showViewOnlyBanner: showRestoreBanner,
            setShowViewOnlyBanner,
            setMode,
            mode: modeState,
            loading: loadingState,
            setLoading,
        }),
        [
            postSessionIdState,
            setPostSessionId,
            selectedAccountState,
            setSelectedAccount,
            mediaFilesState,
            setMediaFiles,
            messages,
            addMessage,
            selectedResponseState,
            setSelectedResponse,
            setScheduleDate,
            scheduleDateState,
            shouldRestore,
            setShouldRestoreVersion,
            showRestoreBanner,
            setShowViewOnlyBanner,
            setMode,
            modeState,
            loadingState,
            setLoading,
        ]
    );

    return (
        <PostBuilderContext.Provider value={value}>
            {children}
        </PostBuilderContext.Provider>
    );
};

export const useCreatePost = () => {
    const ctx = useContext(PostBuilderContext);
    if (!ctx)
        throw new Error('useCreatePost must be used within CreatePostProvider');
    return ctx;
};
