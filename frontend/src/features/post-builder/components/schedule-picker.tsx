import { useCallback, useMemo, useState } from 'react';

import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';

import { CustomButton, TimePicker, CustomCalendarHeader } from '../../../ui';
import { useCreatePost } from '../providers/post-builder-context';
import {
    useAddPostCampaign,
    useCreateTwitterPost,
    useReviseTwitterPost,
    useUpdateCampaignPost,
} from '../api';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toastHelper from '../../../lib/tostify.helper';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeys } from '../../../shared';
import { PagesRoutes } from '../../../routes';
import { formatAndValidateDateTime } from '../../../lib';

const SchedulePicker = ({ onCancel, defaultDate = new Date() }) => {
    const { tweetId } = useParams();
    const [searchParams] = useSearchParams();
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const [selectedDate, setSelectedDate] = useState<Date>(defaultDate);
    const [month, setMonth] = useState<Date>(defaultDate);
    const [hour, setHour] = useState(1);
    const [minute, setMinute] = useState(0);
    const [amPm, setAmPm] = useState<'AM' | 'PM'>('AM');

    const today = useMemo(() => new Date(), []);

    const isComingFromCampaign =
        searchParams.get('isComingFromCampaign') === 'true';
    const campaignId = searchParams.get('campaignId');
    const campaignName = searchParams.get('campaignName');

    const {
        setScheduleDate,
        selectedAccount,
        mode: postBuilderMode,
        selectedResponse,
    } = useCreatePost();

    const createPost = useCreateTwitterPost();
    const revisePost = useReviseTwitterPost(Number(tweetId));
    const updateCampaignPost = useUpdateCampaignPost(Number(tweetId));
    const addCampaignPost = useAddPostCampaign();

    const navigateToCampaign = useCallback(() => {
        if (!campaignId || !campaignName) return;
        navigate(
            `${PagesRoutes.CAMPAIGN_DETAIL}/${campaignId}?name=${campaignName}`
        );
    }, [campaignId, campaignName, navigate]);

    const showError = useCallback((err: any, fallback: string) => {
        const msg = err?.response?.data?.detail ?? fallback;
        toastHelper.error(msg);
    }, []);

    const showSuccess = useCallback((msg?: string) => {
        toastHelper.success(msg ?? 'Success');
    }, []);

    const invalidateAll = useCallback(() => {
        queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_POSTS] });
        queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_CAMPAIGNS] });
        queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_POST_BY_ID] });
        queryClient.invalidateQueries({
            queryKey: [QueryKeys.GET_CAMPAIGN_DETAIL],
        });
    }, [queryClient]);

    const handleConfirm = useCallback(() => {
        const { dateString: finalDateString } = formatAndValidateDateTime(
            selectedDate,
            hour,
            minute,
            amPm
        );

        setScheduleDate(finalDateString);
        if (postBuilderMode === 'edit') {
            if (isComingFromCampaign && campaignId && campaignName) {
                updateCampaignPost.mutate(
                    {
                        content: selectedResponse?.text,
                        scheduled_time: finalDateString,
                    },
                    {
                        onSuccess: (res) => {
                            showSuccess(res?.message);
                            invalidateAll();
                            navigateToCampaign();
                            onCancel?.();
                        },
                        onError: (err) =>
                            toastHelper.error(
                                err?.response?.data?.detail ??
                                    'Unable to schedule post'
                            ),
                    }
                );
            } else {
                revisePost.mutate(
                    {
                        content: selectedResponse?.text,
                        scheduled_time: finalDateString,
                    },
                    {
                        onSuccess: (res) => {
                            showSuccess(res?.message);
                            invalidateAll();
                            onCancel?.();
                            navigate(PagesRoutes.POSTS);
                        },
                        onError: (err) =>
                            showError(err, 'Unable to revise post'),
                    }
                );
            }
        } else {
            if (isComingFromCampaign && campaignId && campaignName) {
                addCampaignPost.mutate(
                    {
                        account_id: selectedAccount.id,
                        campaign_id: Number(campaignId),
                        scheduled_time: finalDateString,
                    },
                    {
                        onSuccess: (res) => {
                            showSuccess(res?.message);
                            navigateToCampaign();
                            invalidateAll();
                            onCancel?.();
                        },
                        onError: (err) =>
                            showError(err, 'Unable to publish post'),
                    }
                );
            } else {
                createPost.mutate(
                    {
                        account_id: selectedAccount.id,
                        scheduled_time: finalDateString,
                    },
                    {
                        onSuccess: (res) => {
                            showSuccess(res?.message);
                            invalidateAll();
                            onCancel?.();
                            navigate(PagesRoutes.POSTS);
                        },
                        onError: (err) =>
                            showError(err, 'Unable to publish post'),
                    }
                );
            }
        }
    }, [
        addCampaignPost,
        amPm,
        campaignId,
        campaignName,
        createPost,
        hour,
        invalidateAll,
        isComingFromCampaign,
        minute,
        navigate,
        navigateToCampaign,
        onCancel,
        postBuilderMode,
        revisePost,
        selectedAccount.id,
        selectedDate,
        selectedResponse?.text,
        setScheduleDate,
        showError,
        showSuccess,
        updateCampaignPost,
    ]);

    const handleSelectDate = (date?: Date) => {
        if (date) {
            setSelectedDate(date);
            setMonth(date);
        }
    };

    const isLoading =
        createPost.isPending ||
        revisePost.isPending ||
        updateCampaignPost.isPending ||
        addCampaignPost.isPending;

    return (
        <div>
            <p className="text-sm text-[#4B5565] leading-7 tracking-[0.1px] mb-4">
                Pick your date and time from calendar & time picker
            </p>

            <div className="flex border-t border-b pt-4">
                <div className="flex-1 border-r pr-6">
                    <CustomCalendarHeader
                        currentMonth={month}
                        selectedDate={selectedDate}
                        onMonthChange={setMonth}
                        onToday={() => {
                            const today = new Date();
                            setMonth(today);
                            setSelectedDate(today);
                        }}
                    />

                    <DayPicker
                        mode="single"
                        disabled={(date) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            return date < today;
                        }}
                        hideNavigation
                        month={month}
                        onMonthChange={setMonth}
                        selected={selectedDate}
                        onSelect={handleSelectDate}
                        modifiersClassNames={{
                            selected: 'bg-[#3C4194] text-white rounded-full',
                            today: `${selectedDate.getDate() === today.getDate() ? 'text-white' : 'text-[#3C4194]'}`,
                        }}
                    />
                </div>

                <TimePicker
                    hour={hour}
                    minute={minute}
                    ampm={amPm}
                    onHourChange={setHour}
                    onMinuteChange={setMinute}
                    onAmPmChange={setAmPm}
                />
            </div>

            <div className="flex gap-3 justify-end items-center mt-5">
                <CustomButton
                    disabled={isLoading}
                    variant="outlineNoBorder"
                    onClick={onCancel}
                    className="text-[#344054]"
                >
                    Cancel
                </CustomButton>
                <CustomButton onClick={handleConfirm} isSubmitting={isLoading}>
                    Schedule Post
                </CustomButton>
            </div>
        </div>
    );
};

export default SchedulePicker;
