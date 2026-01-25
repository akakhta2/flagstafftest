import {
    createContext,
    Dispatch,
    ReactNode,
    SetStateAction,
    useContext,
    useMemo,
    useState,
} from 'react';

import { PreviewUpgradeSubscriptionResponse } from '../settings.types';

interface SubscriptionAndPaymentsProviderProps {
    previewUpgradeSubscriptionSummary: PreviewUpgradeSubscriptionResponse | null;
    setPreviewUpgradeSubscriptionSummary: Dispatch<
        SetStateAction<PreviewUpgradeSubscriptionResponse | null>
    >;
    showAvailablePlansModal: boolean;
    setShowAvailablePlansModal: Dispatch<SetStateAction<boolean>>;
}

const SubscriptionAndPaymentsContext =
    createContext<SubscriptionAndPaymentsProviderProps | null>(null);

export const SubscriptionAndPaymentsProvider = ({
    children,
}: {
    children: ReactNode;
}) => {
    const [
        previewUpgradeSubscriptionSummary,
        setPreviewUpgradeSubscriptionSummary,
    ] = useState<PreviewUpgradeSubscriptionResponse | null>(null);

    const [showAvailablePlansModal, setShowAvailablePlansModal] =
        useState(false);

    const values = useMemo(
        () => ({
            previewUpgradeSubscriptionSummary,
            setPreviewUpgradeSubscriptionSummary,
            showAvailablePlansModal,
            setShowAvailablePlansModal,
        }),
        [previewUpgradeSubscriptionSummary, showAvailablePlansModal]
    );

    return (
        <SubscriptionAndPaymentsContext.Provider value={values}>
            {children}
        </SubscriptionAndPaymentsContext.Provider>
    );
};

export const useSubscriptionAndPaymentsContext = () => {
    const context = useContext(SubscriptionAndPaymentsContext);
    if (!context) {
        throw new Error(
            'useSubscriptionAndPaymentsContext must be used within SubscriptionAndPaymentsProvider'
        );
    }
    return context;
};
