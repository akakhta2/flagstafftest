import LOGO from "../../../assets/images/svgs/logo.svg";
import { CustomButton } from "../../../ui";
import toastHelper from "../../../lib/tostify.helper";
import { useResetEmail } from "./api";
import { ResetEmailPayload } from "./forget-password.types";
import { useSearchParams } from "react-router-dom";

const VerifyEmail = () => {
    const [searchParams] = useSearchParams();
    const email = searchParams.get("email");
    const { mutate, isPending } = useResetEmail();

    const onSubmit = () => {
        const payload: ResetEmailPayload = {
            email: email,
        };
        mutate(payload, {
            onSuccess: () => {
                toastHelper.success('An email has been sent to you for verification purposes. In case of no email received please contact support.');

            },
            onError: (err) => {
                const detail = err.response?.data?.detail ?? 'Verify Email failed';
                toastHelper.error(detail);
            },
        });
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-48px)] py-20 px-3 md:p-20 relative z-10">
            <div className="flex flex-col items-center justify-center md:w-[430px]">
                <img src={LOGO} alt="logo" className="mb-2" />
                <h3 className="text-[22px] text-black leading-[124%] tracking-[0.25px] font-medium mb-2">
                    Verify your email
                </h3>
                <h6 className="text-sm text-[#00000099] tracking-[0.17px] leading-[143%] mb-6 text-center">
                    A <span className="font-bold"> Reset Password </span> link has been sent to your email please check your email and click on the link to reset.
                </h6>

                <div className="flex justify-end items-center gap-4 w-full">
                    <CustomButton
                        disabled={isPending}
                        variant="primary"
                        type="submit"
                        className="text-sm font-medium text-gray-700  w-full"
                        isSubmitting={isPending}
                        onClick={() => onSubmit()}
                    >
                        Didn’t receive the code? Resend to email
                    </CustomButton>
                </div>

            </div>
        </div>
    );
};

export default VerifyEmail;
