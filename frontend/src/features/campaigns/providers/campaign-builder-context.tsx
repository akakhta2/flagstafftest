import {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
} from 'react';

import { useQueryClient } from '@tanstack/react-query';

import { CampaignSuggestion } from '../campaign-builder/campaign-builder.types';
import { SocialAccountService } from '../../../services';
import { useCreatePreview } from '../campaign-builder/api';
import { QueryKeys } from '../../../shared';
import toastHelper from '../../../lib/tostify.helper';

interface CampaignContextType {
    campaignGoal: string;
    handleGoalChange: (v: string) => void;
    campaignName: string;
    setCampaignName: (v: string) => void;
    loader: boolean;
    numPosts: number;
    setNumPosts: (v: number) => void;
    platform: string;
    setPlatform: (v: string) => void;
    startDate: string;
    setStartDate: (v: string) => void;
    endDate: string;
    setEndDate: (v: string) => void;
    summary: string;
    setSummary: (v: string) => void;
    // locations: string[];
    // setLocations: (v: string[]) => void;
    gender: string[];
    setGender: (v: string[]) => void;
    age: string[];
    setAge: (v: string[]) => void;
    suggestedStructure: CampaignSuggestion;
    setSuggestedStructure: (v: CampaignSuggestion) => void;
    onUseThisCampaign: () => void;
    shouldShowCreditsErrorModal: boolean;
    setShouldShowCreditsErrorModal: (v: boolean) => void;
}

const CampaignContext = createContext<CampaignContextType | null>(null);

export const CampaignProvider = ({ children }: { children: ReactNode }) => {
    const queryClient = useQueryClient();
    const goalTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const [campaignGoal, setCampaignGoal] = useState('');
    const [campaignName, setCampaignName] = useState('');
    const [numPosts, setNumPosts] = useState(0);
    const [platform, setPlatform] = useState('twitter');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [summary, setSummary] = useState('');
    const [gender, setGender] = useState<string[]>([]);
    const [age, setAge] = useState<string[]>([]);
    const [suggestedStructure, setSuggestedStructure] =
        useState<CampaignSuggestion>();
    const [shouldShowCreditsErrorModal, setShouldShowCreditsErrorModal] =
        useState(false);

    const { mutate, isPending } = useCreatePreview();

    const generateAIStructure = useCallback(
        (goal: string) => {
            mutate(
                {
                    goal,
                    account_id: SocialAccountService.getSelectedAccount()?.id,
                },
                {
                    onSuccess: (response) => {
                        setSuggestedStructure(response);
                        queryClient.invalidateQueries({
                            queryKey: [QueryKeys.GET_CREDITS_DETAIL],
                        });
                    },
                    onError: (err) => {
                        const detail =
                            err?.response?.data?.detail ??
                            'Unable to get AI response, please try again.';

                        if (
                            detail ===
                            `You've reached the limit for ai content credit.`
                        ) {
                            setShouldShowCreditsErrorModal(true);
                        } else {
                            toastHelper.error(detail);
                            setShouldShowCreditsErrorModal(false);
                        }
                    },
                }
            );
        },
        [mutate, queryClient]
    );

    const handleGoalChange = useCallback(
        (value: string) => {
            setCampaignGoal(value);

            if (goalTimer.current) clearTimeout(goalTimer.current);

            goalTimer.current = setTimeout(() => {
                if (value && value.trim().length > 0) {
                    generateAIStructure(value);
                }
            }, 1500);
        },
        [generateAIStructure]
    );

    const onUseThisCampaign = useCallback(() => {
        const formatDate = (iso?: string) => (iso ? iso.split('T')[0] : '');

        setCampaignGoal(suggestedStructure?.goal);
        setCampaignName(suggestedStructure?.name);
        setNumPosts(suggestedStructure?.post_count);
        setPlatform(suggestedStructure?.platform);
        setStartDate(formatDate(suggestedStructure?.duration?.start_date));
        setEndDate(formatDate(suggestedStructure?.duration?.end_date));
        setSummary(suggestedStructure?.summary);
        setGender(suggestedStructure?.targeted_audience?.gender ?? []);
        setAge(suggestedStructure?.targeted_audience?.age ?? []);
    }, [suggestedStructure]);

    const values = useMemo(
        () => ({
            campaignGoal,
            handleGoalChange,
            campaignName,
            setCampaignName,
            loader: isPending,
            numPosts,
            setNumPosts,
            platform,
            setPlatform,
            startDate,
            setStartDate,
            endDate,
            setEndDate,
            summary,
            setSummary,
            gender,
            setGender,
            age,
            setAge,
            suggestedStructure,
            setSuggestedStructure,
            onUseThisCampaign,
            shouldShowCreditsErrorModal,
            setShouldShowCreditsErrorModal,
        }),
        [
            age,
            campaignGoal,
            campaignName,
            endDate,
            gender,
            handleGoalChange,
            isPending,
            numPosts,
            onUseThisCampaign,
            platform,
            shouldShowCreditsErrorModal,
            startDate,
            suggestedStructure,
            summary,
        ]
    );

    return (
        <CampaignContext.Provider value={values}>
            {children}
        </CampaignContext.Provider>
    );
};

export const useCampaignContext = () => {
    const ctx = useContext(CampaignContext);
    if (!ctx)
        throw new Error(
            'useCampaignContext must be used inside CampaignProvider'
        );
    return ctx;
};
