import React, {
    createContext,
    useContext,
    useState,
    useRef,
    ReactNode,
    RefObject,
} from 'react';

import { SchedulerEvent } from '../scheduler.types';

type ViewType = 'month' | 'week' | 'day';

export interface SchedulerContextType {
    calendarRef: RefObject<any>;

    events: SchedulerEvent[];
    setEvents: React.Dispatch<React.SetStateAction<SchedulerEvent[]>>;

    currentDate: Date;
    setCurrentDate: React.Dispatch<React.SetStateAction<Date>>;

    viewType: ViewType;
    setViewType: React.Dispatch<React.SetStateAction<ViewType>>;

    selectedEvent: SchedulerEvent | null;
    setSelectedEvent: React.Dispatch<
        React.SetStateAction<SchedulerEvent | null>
    >;

    openModal: boolean;
    setOpenModal: React.Dispatch<React.SetStateAction<boolean>>;
}

const SchedulerContext = createContext<SchedulerContextType | undefined>(
    undefined
);

export const SchedulerProvider = ({ children }: { children: ReactNode }) => {
    const calendarRef = useRef<any>(null);

    const [events, setEvents] = useState<SchedulerEvent[]>([]);
    const [currentDate, setCurrentDate] = useState<Date>(new Date());

    const [viewType, setViewType] = useState<ViewType>('week');

    const [selectedEvent, setSelectedEvent] = useState<SchedulerEvent | null>(
        null
    );

    const [openModal, setOpenModal] = useState<boolean>(false);

    return (
        <SchedulerContext.Provider
            value={{
                calendarRef,

                events,
                setEvents,

                currentDate,
                setCurrentDate,

                viewType,
                setViewType,

                selectedEvent,
                setSelectedEvent,

                openModal,
                setOpenModal,
            }}
        >
            {children}
        </SchedulerContext.Provider>
    );
};

export const useScheduler = () => {
    const context = useContext(SchedulerContext);
    if (!context) {
        throw new Error('useScheduler must be used inside SchedulerProvider');
    }
    return context;
};
