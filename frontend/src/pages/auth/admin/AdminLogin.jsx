// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useMutation } from "@tanstack/react-query";
import shieldIcon from "../../../assets/icons/auth/sheild_white.svg";
import eyeIcon from "../../../assets/icons/admin/eye.svg";
import closeEyeIcon from "../../../assets/icons/admin/close_eye.svg";
import FormButton from "../../../components/auth/doctor/FormButton";
import BackToRoleSelection from "../../../components/auth/doctor/BackToRoleSelection";
import { adminLoginInitialValues } from "../../../formik/initialValues/auth.initialvalues";
import { adminLoginSchema } from "../../../formik/validationSchema/auth.validation";
import { login } from "../../../services/auth/auth.api";
import { authStore } from "../../../services/store/authStore";
import queryClient from "../../../services/providers/queryClient";

const ADMIN_ROLE_ID = 1;

const Admin = () => {
    // -------------------------------------------------------- All Hooks ----------------------------------------------------//

    // Used to enter the Admin portal after shared credential login.
    const navigate = useNavigate();
    const loginMutation = useMutation({ mutationFn: login });

    // -------------------------------------------------------- All States ----------------------------------------------------//

    // True when the password is visible, false when it is hidden
    const [showPassword, setShowPassword] = useState(false);

    // -------------------------------------------------------- Handler Functions : form submit ----------------------------------------------------//

    const handleSubmit = async (values, { setSubmitting, setStatus }) => {
        setStatus(undefined);
        try {
            const response = await loginMutation.mutateAsync({ email: values.email, password: values.password });
            if (!response?.token || !response?.data || response.data.role_id !== ADMIN_ROLE_ID) {
                setStatus('This account is not authorized for the Admin portal.');
                return;
            }
            const initializedSession = authStore.setSession({ token: response.token, user: response.data });
            if (!initializedSession?.sessionId) {
                setStatus('Unable to initialize a secure session. Please try again.');
                return;
            }
            queryClient.removeQueries({ queryKey: ['auth', 'session'] });
            navigate('/admin', { replace: true });
        } catch (error) {
            setStatus(error.response?.data?.message || 'Unable to sign in. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="w-full">
            {/* ----------------------------------------------- Header ----------------------------------------------- */}

            {/* Header: icon -> title (32px gap), then subtitle (22px gap) */}
            <header className="flex w-full flex-col items-center gap-3 768:gap-5.5">
                <div className="flex w-full flex-col items-center gap-5 768:gap-8">
                    {/* Icon box: 20px padding + 60px icon = 100px */}
                    <div className="rounded-lg bg-tomato-bisque p-5">
                        <img src={shieldIcon} alt="Admin shield" className="size-15 object-contain" />
                    </div>

                    <h1 className="text-center font-lato text-2xl font-bold leading-tight text-black 768:text-[32px] 768:leading-[38px]">
                        Admin Sign In
                    </h1>
                </div>

                <p className="text-center font-lato text-base leading-snug text-cool-gray 768:text-lg 768:leading-[22px]">
                    Verify your Identity
                </p>
            </header>

            {/* ----------------------------------------------- Login Form ----------------------------------------------- */}

            {/* Login Form: 28px below the header, 22px between blocks */}
            {/* Formik handles the values, the validation and the submit */}
            <Formik
                initialValues={adminLoginInitialValues}
                validationSchema={adminLoginSchema}
                onSubmit={handleSubmit}
            >
                {({ isSubmitting, status }) => (
                    <Form noValidate className="mt-5 flex w-full flex-col gap-4 768:mt-7 768:gap-5.5">
                        {/* ----------------------------------------------- Fields + Button ----------------------------------------------- */}

                        {/* Fields + button: 22px gap */}
                        <div className="flex w-full flex-col gap-4 768:gap-5.5">
                            {status && <p role="alert" className="font-lato text-sm text-whero-red">{status}</p>}
                            {/* Email field: the error message shows below it if validation fails */}
                            <div className="w-full">
                                <label
                                    htmlFor="email"
                                    className="mb-1 block font-poppins text-base font-medium leading-normal text-charcoal-gray 768:text-[22px] 768:leading-[33px]"
                                >
                                    Email
                                </label>
                                <Field
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="write your email"
                                    className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-santas-grey focus:border-azul 768:py-[15px] 768:text-lg 768:leading-[22px]"
                                />
                                <ErrorMessage
                                    name="email"
                                    component="p"
                                    className="mt-1 font-lato text-sm text-whero-red"
                                />
                            </div>

                            {/* Password field: the error message shows below it if validation fails */}
                            <div className="w-full">
                                <label
                                    htmlFor="password"
                                    className="mb-1 block font-poppins text-base font-medium leading-normal text-charcoal-gray 768:text-[22px] 768:leading-[33px]"
                                >
                                    Password
                                </label>

                                {/* The eye button sits inside the input, on the right */}
                                <div className="relative w-full">
                                    {/* The two [&::-ms-...] classes hide the extra eye that Microsoft Edge adds to password inputs */}
                                    <Field
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="write your password"
                                        className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 pr-12 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-santas-grey focus:border-azul 768:py-[15px] 768:text-lg 768:leading-[22px] [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute right-[17px] top-1/2 -translate-y-1/2"
                                    >
                                        {/* Password hidden -> eye icon, password visible -> closed eye icon */}
                                        <img
                                            src={showPassword ? closeEyeIcon : eyeIcon}
                                            alt=""
                                            className="size-5 object-contain"
                                        />
                                    </button>
                                </div>

                                <ErrorMessage
                                    name="password"
                                    component="p"
                                    className="mt-1 font-lato text-sm text-whero-red"
                                />
                            </div>

                            {/* Button: desktop 15px + 30px line + 15px = 60px */}
                            {/* Disabled while the form is submitting so it can't be clicked twice */}
                            <FormButton
                                type="submit"
                                variant="gradient"
                                fullWidth
                                disabled={isSubmitting}
                                className="cursor-pointer rounded-[15px]! border-0! bg-gradient-to-r! from-tomato-bisque! to-fall-river! py-3! text-xl! font-normal! shadow-formBtn 768:py-[15px]! 768:text-[25px]! 768:leading-[30px]!"
                            >
                                Sign In
                            </FormButton>
                        </div>

                        {/* ----------------------------------------------- Links ----------------------------------------------- */}

                        {/* Links: 18px gap */}
                        <div className="flex w-full flex-col items-center gap-3 768:gap-4.5">
                            {/* Opens the forgot password page */}
                            <Link
                                to="/auth/admin-forgot-password"
                                className="text-center font-lato text-base font-medium leading-snug text-biloxi-blue hover:underline 768:text-lg 768:leading-[22px]"
                            >
                                Forgot Password ?
                            </Link>

                            {/* Goes back to the role selection page */}
                            <BackToRoleSelection
                                size="sm"
                                onClick={() => navigate("/auth")}
                                className="cursor-pointer"
                            />
                        </div>
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default Admin;
