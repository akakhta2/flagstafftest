import { TAX_PRICE } from "../signup.constants";

interface OrderSummaryProps {
    orderSummary: Array<{ name: string; price: string; }>;
    planPrice: string;
    wrapperClasses?: string;
    headingClasses: string;
    totalAmountTextClasses: string;
    totalAmoutClasses: string;
    summaryItemNameClasses: string;
    summaryItemPriceClasses: string;
}

export const OrderSummary = ({ 
    orderSummary, 
    planPrice, 
    wrapperClasses, 
    headingClasses, 
    totalAmountTextClasses, 
    totalAmoutClasses,
    summaryItemNameClasses,
    summaryItemPriceClasses,
 }: Readonly<OrderSummaryProps>) => {
    return (
        <div className={wrapperClasses}>
            <h2 className={headingClasses}>Order Summary</h2>
            {orderSummary.map((item) => (
                <div key={item.name} className="flex items-center justify-between my-2">
                    <p className={summaryItemNameClasses}>
                        {item.name}
                    </p>
                    <p className={summaryItemPriceClasses}>
                        ${item.price}
                    </p>
                </div>
            ))}

            <hr className="border-t border-[#CDD5DF]" />

            <div className="flex items-center justify-between my-2">
                <p className={totalAmountTextClasses}>
                    Total Amount
                </p>
                <p className={totalAmoutClasses}>
                    ${(Number(planPrice) + Number(TAX_PRICE)).toFixed(2)}
                </p>
            </div>
        </div>
    );
};