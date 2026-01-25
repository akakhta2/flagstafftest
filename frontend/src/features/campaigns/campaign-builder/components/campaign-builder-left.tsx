import { useEffect, useMemo } from 'react';

import { getPlatformIcon } from '../../../../shared';
import {
    CreditsEndAlert,
    Loader,
    Modal,
    SelectOption,
    SelectSocialAccount,
} from '../../../../ui';
import { useCampaignContext } from '../../providers/campaign-builder-context';
import { useGetGoalSuggestions } from '../api';
import toastHelper from '../../../../lib/tostify.helper';

const SOCIAL_PLATFORMS: SelectOption[] = [
    {
        label: 'X (Twitter)',
        value: 'twitter',
        imageUrl: getPlatformIcon('twitter'),
        imageAlt: 'twitter',
    },
];

const normalizeAge = (label: string) => {
    return label.replaceAll(/\s|Y/g, '');
};

const normalizeGender = (g: string) => g.toLowerCase().replaceAll(/\s+/g, '');

export const CampaignBuilderLeft = () => {
    const { data, isError, error, isLoading, isFetching } =
        useGetGoalSuggestions();

    const {
        campaignGoal,
        handleGoalChange,
        loader,
        campaignName,
        setCampaignName,
        numPosts,
        setNumPosts,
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
        shouldShowCreditsErrorModal,
        setShouldShowCreditsErrorModal,
    } = useCampaignContext();

    const today = useMemo(() => new Date().toISOString().split('T')[0], []);

    useEffect(() => {
        setPlatform(SOCIAL_PLATFORMS[0]?.value as string);
    }, [setPlatform]);

    useEffect(() => {
        if (isError && error) {
            toastHelper.error(
                error?.response?.data?.detail ??
                    'Unable to get goal suggestions'
            );
        }
    }, [isError, error]);

    return (
        <>
            <div className="w-full h-full overflow-y-auto p-6 bg-[#FFFFFF99] rounded-3xl relative z-10">
                <div className="mb-4">
                    <h1 className="font-medium text-[#263238] text-[22px]">
                        Create Campaign
                    </h1>
                    <p className="text-[#4B5565] text-base font-medium tracking-[0.15px]">
                        Enter details below to create your campaign
                    </p>
                </div>

                <div className="space-y-1">
                    <label
                        htmlFor="campaignGoal"
                        className="font-medium text-sm text-[#263238] leading-5"
                    >
                        Campaign Goal
                    </label>
                    <div className="relative">
                        <input
                            className="w-full border rounded-lg p-3 bg-white border-[#D0D5DD] hover:border-[#3C4194] focus:border-[#3C4194] focus-visible:outline-none pr-10"
                            placeholder="Enter campaign goal"
                            value={campaignGoal}
                            id="campaignGoal"
                            onChange={(e) => handleGoalChange(e.target.value)}
                        />

                        {loader && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                <svg
                                    aria-hidden="true"
                                    className="inline w-6 h-6 text-gray-200 animate-spin dark:text-[#3C4194] fill-[#3C4194] dark:fill-gray-300"
                                    viewBox="0 0 100 101"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                                        fill="currentColor"
                                    />
                                    <path
                                        d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                                        fill="currentFill"
                                    />
                                </svg>
                            </div>
                        )}
                    </div>

                    {(isLoading || isFetching) && (
                        <Loader message="Loading suggestions" />
                    )}

                    {Array.isArray(data?.suggestions) &&
                        data?.suggestions.length > 0 && (
                            <div className="space-y-1 text-sm px-3 my-3 py-2">
                                <h6 className="font-medium text-sm text-[#263238] leading-5 mb-2">
                                    Suggested Result
                                </h6>
                                {data?.suggestions.map((suggestion) => (
                                    <button
                                        onClick={() =>
                                            handleGoalChange(suggestion)
                                        }
                                        className="block text-left"
                                        key={suggestion}
                                    >
                                        <p
                                            className="text-sm text-[#757575]"
                                            key={suggestion}
                                        >
                                            {suggestion}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        )}
                </div>

                <div className="space-y-1 mb-3">
                    <label
                        htmlFor="campaignName"
                        className="font-medium text-sm text-[#263238] leading-5"
                    >
                        Campaign Name
                    </label>
                    <input
                        className="w-full border rounded-lg p-3 bg-white border-[#D0D5DD] hover:border-[#3C4194] focus:border-[#3C4194] focus-visible:outline-none"
                        placeholder="Enter campaign name"
                        value={campaignName}
                        id="campaignName"
                        onChange={(e) => setCampaignName(e.target.value)}
                    />
                </div>

                <div className="space-y-1 mb-3">
                    <label
                        htmlFor="numPosts"
                        className="font-medium text-sm text-[#263238] leading-5"
                    >
                        Number of Posts
                    </label>
                    <input
                        type="number"
                        className="w-full border rounded-lg p-3 bg-white border-[#D0D5DD] hover:border-[#3C4194] focus:border-[#3C4194] focus-visible:outline-none"
                        placeholder="Enter number of posts"
                        value={numPosts}
                        id="numPosts"
                        onChange={(e) => setNumPosts(Number(e.target.value))}
                    />
                </div>

                <div className="space-y-1 mb-3">
                    <p className="font-medium text-sm text-[#263238] leading-5">
                        Platform
                    </p>
                    <SelectSocialAccount
                        options={SOCIAL_PLATFORMS}
                        value={SOCIAL_PLATFORMS[0]?.value as string}
                        onChange={(value) => setPlatform(value as string)}
                        placeholder="Choose Platform"
                        className="border border-[#D0D5DD] rounded-lg"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-3">
                    <div className="space-y-1">
                        <label
                            htmlFor="startDate"
                            className="font-medium text-sm text-[#263238] leading-5"
                        >
                            Starting Date
                        </label>
                        <input
                            type="date"
                            id="startDate"
                            className="w-full border rounded-lg p-3 bg-white border-[#D0D5DD] hover:border-[#3C4194] focus:border-[#3C4194] focus-visible:outline-none"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            min={today}
                        />
                    </div>

                    <div className="space-y-1">
                        <label
                            htmlFor="endDate"
                            className="font-medium text-sm text-[#263238] leading-5"
                        >
                            Ending Date
                        </label>
                        <input
                            type="date"
                            className="w-full border rounded-lg p-3 bg-white border-[#D0D5DD] hover:border-[#3C4194] focus:border-[#3C4194] focus-visible:outline-none"
                            value={endDate}
                            id="endDate"
                            onChange={(e) => setEndDate(e.target.value)}
                            min={today}
                        />
                    </div>
                </div>

                <div className="space-y-1 mb-1">
                    <label
                        htmlFor="summary"
                        className="font-medium text-sm text-[#263238] leading-5"
                    >
                        Campaign Summary (optional)
                    </label>
                    <textarea
                        className="w-full border rounded-lg p-3 bg-white border-[#D0D5DD] hover:border-[#3C4194] focus:border-[#3C4194] focus-visible:outline-none"
                        placeholder="Enter a description..."
                        value={summary}
                        id="summary"
                        onChange={(e) => setSummary(e.target.value)}
                    />
                </div>

                <div className="space-y-1 mb-3">
                    <p className="font-medium text-sm text-[#263238] leading-5">
                        Select Gender
                    </p>
                    <div className="flex gap-3 flex-wrap">
                        {['All', 'Male', 'Female', 'Prefer not to say'].map(
                            (g) => {
                                const normalized = normalizeGender(g);

                                const isSelected = gender.includes(normalized);

                                return (
                                    <button
                                        key={g}
                                        onClick={() => {
                                            if (isSelected) {
                                                setGender(
                                                    gender.filter(
                                                        (item) =>
                                                            item !== normalized
                                                    )
                                                );
                                            } else {
                                                setGender([
                                                    ...gender,
                                                    normalized,
                                                ]);
                                            }
                                        }}
                                        className={`px-3 py-1 rounded-full border ${
                                            isSelected
                                                ? 'bg-[#767CDA] text-white'
                                                : 'bg-white'
                                        }`}
                                    >
                                        {g}
                                    </button>
                                );
                            }
                        )}
                    </div>
                </div>

                <div className="space-y-1">
                    <p className="font-medium text-sm text-[#263238] leading-5">
                        Age
                    </p>
                    <div className="flex gap-3 flex-wrap">
                        {[
                            'All',
                            '18 - 25Y',
                            '25 - 35Y',
                            '35 - 45Y',
                            '45 - 55Y',
                            '55 - 65Y',
                        ].map((a) => {
                            const normalized = normalizeAge(a);

                            const isSelected = age.includes(normalized);

                            return (
                                <button
                                    key={a}
                                    onClick={() => {
                                        if (isSelected) {
                                            setAge(
                                                age.filter(
                                                    (item) =>
                                                        item !== normalized
                                                )
                                            );
                                        } else {
                                            setAge([...age, normalized]);
                                        }
                                    }}
                                    className={`px-3 py-1 rounded-full border ${
                                        isSelected
                                            ? 'bg-[#767CDA] text-white'
                                            : 'bg-white'
                                    }`}
                                >
                                    {a}
                                </button>
                            );
                        })}
                    </div>
                </div>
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
