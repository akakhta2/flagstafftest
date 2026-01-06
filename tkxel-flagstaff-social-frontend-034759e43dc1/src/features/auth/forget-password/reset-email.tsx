import { useNavigate } from "react-router-dom";
import LOGO from "../../../assets/images/svgs/logo.svg";
import { CustomButton, FloatingLabelInput } from "../../../ui";
import { PagesRoutes } from "../../../routes";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import toastHelper from "../../../lib/tostify.helper";
import { useResetEmail } from "./api";
import { ResetEmailPayload } from "./forget-password.types";

const schema = yup.object().shape({
    email: yup.string().required("This field is required. Please complete all mandatory fields before proceeding.").matches(
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
        "Please enter a valid email address."),
});

const ResetEmail = () => {
    const navigate = useNavigate();
    const { mutate, isPending } = useResetEmail();

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
    } = useForm({
        resolver: yupResolver(schema),
        mode: "onChange",
    });

    const onSubmit = (data: ResetEmailPayload) => {
        const payload: ResetEmailPayload = {
            email: data.email,
        };
        mutate(payload, {
            onSuccess: () => {
                const params = new URLSearchParams({ email: payload.email });
                navigate(`${PagesRoutes.VERIFY_EMAIL}?${params.toString()}`);
            },
            onError: (err) => {
                const detail = err.response?.data?.detail ?? 'Reset Email failed';
                toastHelper.error(detail);
            },
        });
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-48px)] py-20 px-3 md:p-20 relative z-10">
            <div className="flex flex-col items-center justify-center md:w-[430px]">
                <img src={LOGO} alt="logo" className="mb-2" />
                <h3 className="text-[22px] text-black leading-[124%] tracking-[0.25px] font-medium mb-2">
                    Forgot Password
                </h3>
                <h6 className="text-sm text-[#00000099] tracking-[0.17px] leading-[143%] mb-6  text-center">
                    Enter the email address associated with your account, then check your inbox for a reset link.
                </h6>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 w-full">

                    <FloatingLabelInput
                        label="Email"
                        type="email"
                        {...register("email")}
                        error={errors.email?.message}
                    />

                    <div className="flex justify-end items-center gap-3">
                        <CustomButton
                            variant="secondary"
                            onClick={() => navigate(`../${PagesRoutes.LOGIN}`)}
                            className="text-sm font-medium text-gray-700  w-full"
                        >
                            Back to login
                        </CustomButton>
                        <CustomButton
                            disabled={!isValid || isPending}
                            variant="primary"
                            type="submit"
                            className="text-sm font-medium text-gray-700  w-full"
                            isSubmitting={isPending}
                        >
                            Send Email
                        </CustomButton>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ResetEmail;
