import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import loginBg from "../../../assets/images/pngs/login-screen-bg.png";
import { StorageKeys, useStorage } from "../../../shared";
import { CustomButton, FloatingLabelInput } from "../../../ui";
import Google from '../../../assets/images/svgs/google.svg';
import toastHelper from "../../../lib/tostify.helper";
import { useLogin } from "./api";
import { LoginPayload } from "./login.types";
import { PagesRoutes } from "../../../routes";
import { useGsuiteLogin } from "../api";


const schema = yup.object().shape({
    email: yup.string().required("This field is required. Please complete all mandatory fields before proceeding.").matches(
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
        "Please enter a valid email address."),
    password: yup.string().required("This field is required. Please complete all mandatory fields before proceeding.")
        .min(8, "Password must be at least 8 characters")
});

const Login = () => {
    const navigate = useNavigate();
    const { setMultipleItems } = useStorage();
    const { mutate, isPending } = useLogin();

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
    } = useForm({
        resolver: yupResolver(schema),
        mode: "onChange",
    });

    const onSubmit = (data: LoginPayload) => {
        const payload: LoginPayload = {
            email: data.email,
            password: data.password,
        };
        mutate(payload, {
            onSuccess: (response) => {
                setMultipleItems({
                    [StorageKeys.TOKEN]: response.access,
                    [StorageKeys.REFRESH_TOKEN]: response.refresh,
                    [StorageKeys.USER_DETAIL]: response.user,
                    [StorageKeys.USER_NAME]: response.name,
                    [StorageKeys.BRAND_NAME]: response.brand,
                    [StorageKeys.USER_ROLE]: response.role,
                    [StorageKeys.TENANT_TYPE]: response.tenant_type,
                });
                navigate(`../../${PagesRoutes.HOME}`);
            },
            onError: (err) => {
                const detail = err.response?.data?.detail ?? 'Login failed';
                toastHelper.error(detail);
            },
        });
    };

    const { login: gsuiteLogin, isLoading } = useGsuiteLogin({
        onSuccess: (response) => {
            if (response.isNewUser) {
                navigate(`../${PagesRoutes.SIGNUP}`);
            } else {
                navigate(`../../${PagesRoutes.HOME}`);
            }
        },
    });

    const navigateToSignup = () => {
        navigate(`../${PagesRoutes.SIGNUP}`);
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center">
            <img
                src={loginBg}
                alt="background"
                className="absolute bg-cover w-full h-full pointer-events-none"
            />
            <div className="relative z-10 bg-white md:w-[441px] w-full m-5 px-5 md:px-10 py-16 rounded-3xl">
                <h2 className="text-[#545BD1] text-[40px] font-bold leading-[100%] tracking-[-1px] mb-11">Flagstaff Social</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full mx-auto">
                    <FloatingLabelInput
                        label="Email"
                        type="email"
                        {...register("email")}
                        labelBackground="#FFFFFF"
                        error={errors.email?.message}
                    />
                    <FloatingLabelInput
                        label="Password"
                        type="password"
                        {...register("password")}
                        labelBackground="#FFFFFF"
                        error={errors.password?.message}
                    />
                    <button type="button" onClick={() => navigate(`../${PagesRoutes.FORGET_PASSWORD}`)} className="w-full text-right">
                        <p className="text-base text-[#263238] font-medium leading-[100%] tracking-[0.1px]">Forgot password?</p>
                    </button>
                    <CustomButton disabled={!isValid || isPending || isLoading} isSubmitting={isPending || isLoading} type="submit" variant="primary" className="w-full">
                        Log in
                    </CustomButton>
                </form>
                <div className="relative w-full my-8 border-b-2 border-[#E4E4E7] 
    before:content-['or'] before:absolute before:left-1/2 before:top-1/2 
    before:-translate-x-1/2 before:-translate-y-1/2 
    before:bg-white before:px-2 before:text-[#71717A] before:text-sm">
                </div>
                <button className="w-full py-3 rounded-lg bg-transparent border border-solid border-[#E3E8EF] mb-4" type="button" disabled={isPending || isLoading} onClick={() => gsuiteLogin()}>
                    <img src={Google} alt="google" className="inline-block align-middle mr-2" />
                    <span className=" text-base leading-[100%] tracking-[0.1px] text-[#263238]">Sign in with Google</span>
                </button>
                <h6 className="text-base text-[#263238] tracking-[0.15px] text-center">Do not have a account{' '}
                    <button onClick={navigateToSignup}>
                        <span className="font-medium text-[#545BD1] underline">Signup</span>
                    </button></h6>
            </div>
        </div>
    );
};

export default Login;
