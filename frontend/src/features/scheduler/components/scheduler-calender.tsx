import { useCallback } from 'react';

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';

import { useScheduler } from '../providers/scheduler-context';
import { getPlatformIcon } from '../../../shared';
import { formatUTCTimeIn12HourFormat } from '../../../lib';

import '../../../assets/styles/global.scss';

const renderEventContent = (eventInfo: any) => {
    const type = eventInfo.event.extendedProps.type;
    const viewType = eventInfo.view.type;
    const isWeekView = viewType === 'dayGridWeek';
    const isDayView = viewType === 'dayGridDay';

    const showTime =
        (isWeekView || isDayView) &&
        eventInfo?.event?.extendedProps?.originalStart;
    return (
        <div className={`fc-event-custom fc-${type} cursor-pointer block mb-2`}>
            {showTime && (
                <h6 className="font-bold">
                    {formatUTCTimeIn12HourFormat(
                        eventInfo.event.extendedProps.originalStart
                    )}
                </h6>
            )}
            <div className="flex justify-between items-center">
                <div className="truncate-text">
                    {eventInfo.event.extendedProps.content}
                </div>
                <img
                    src={getPlatformIcon('twitter')}
                    alt="twitter"
                    className="w-4 h-4"
                />
            </div>
        </div>
    );
};

export const SchedulerCalendar = () => {
    const { events, setOpenModal, calendarRef, setSelectedEvent, viewType } =
        useScheduler();

    const handleEventClick = useCallback(
        (info) => {
            setSelectedEvent({
                ...info.event.extendedProps,
                start: info.event.start,
                end: info.event.end,
                id: info.event.id,
            });

            setOpenModal(true);
        },
        [setOpenModal, setSelectedEvent]
    );

    const isMonthView = viewType === 'month';

    return (
        <div className="bg-[#FFFFFF66] rounded-2xl p-4 relative z-10">
            <div className="calendar-container bg-white rounded-2xl border-none overflow-auto">
                <FullCalendar
                    timeZone="UTC"
                    ref={calendarRef}
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    initialView={
                        viewType === 'month'
                            ? 'dayGridMonth'
                            : viewType === 'week'
                              ? 'dayGridWeek'
                              : 'dayGridDay'
                    }
                    headerToolbar={false}
                    events={events}
                    eventContent={renderEventContent}
                    eventClick={handleEventClick}
                    dayHeaderFormat={
                        isMonthView
                            ? { weekday: 'short' }
                            : { weekday: 'short', day: 'numeric' }
                    }
                    expandRows={true}
                    eventOverlap={false}
                    allDaySlot={false}
                    height="auto"
                />
            </div>
        </div>
    );
};
