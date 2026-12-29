// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorMessage, Field, Form, Formik } from "formik";
import supportIcon from "../../../assets/icons/auth/headphone_white.svg";
import eyeIcon from "../../../assets/icons/admin/eye.svg";
import closeEyeIcon from "../../../assets/icons/admin/close_eye.svg";
import Button from "../../../components/common/Button";
import BackToRoleSelection from "../../../components/auth/doctor/BackToRoleSelection";
import { supportLoginInitialValues } from "../../../formik/initialValues/auth.initialvalues";
import { supportLoginSchema } from "../../../formik/validationSchema/auth.validation";
import { useLogin } from "../../../services/auth/auth.queries";
import { authStore } from "../../../services/store/authStore";
import queryClient from "../../../services/providers/queryClient";

const SUPPORT_ROLE_ID = 4;

const Support = () => {
    // -------------------------------------------------------- All Hooks ----------------------------------------------------//

    // Used to move to other pages (support dashboard, role selection)
    const navigate = useNavigate();
    const loginMutation = useLogin();

    // -------------------------------------------------------- All States ----------------------------------------------------//

    // True when the password is visible, false when it is hidden
    const [showPassword, setShowPassword] = useState(false);

    // -------------------------------------------------------- Handler Functions : form submit ----------------------------------------------------//

    const handleSubmit = async (values, { setSubmitting, setStatus }) => {
        setStatus(undefined);
        try {
            const response = await loginMutation.mutateAsync({ email: values.email.trim().toLowerCase(), password: values.password });
            if (!response?.token || !response?.data || Number(response.data.role_id) !== SUPPORT_ROLE_ID) {
                setStatus("This account is not authorized for the Support portal.");
                return;
            }
            const session = authStore.setSession({ token: response.token, user: response.data });
            if (!session?.sessionId) throw new Error("Unable to initialize a secure session. Please try again.");
            queryClient.removeQueries({ queryKey: ["auth", "session"] });
            navigate("/support/tickets", { replace: true });
        } catch (error) {
            setStatus(error.response?.data?.message || error.message || "Unable to sign in. Please check your credentials.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="w-full">
            {/* ----------------------------------------------- Header ----------------------------------------------- */}

            <header className="flex w-full flex-col items-center gap-3 768:gap-5.5">
                <div className="flex w-full flex-col items-center gap-5 768:gap-8">
                    {/* Icon box: 20px padding + 60px icon = 100px */}
                    <div className="rounded-lg bg-vivid-purple p-5">
                        <img src={supportIcon} alt="Support" className="size-15 object-contain" />
                    </div>

                    <h1 className="text-center font-lato text-2xl font-bold text-black 768:text-[32px]">
                        Support Sign In
                    </h1>
                </div>

                <p className="text-center font-lato text-base text-cool-gray 768:text-lg">
                    Sign in to manage support tickets
                </p>
            </header>

            {/* ----------------------------------------------- Login Form ----------------------------------------------- */}

            {/* Formik handles the values, the validation and the submit */}
            <Formik
                initialValues={supportLoginInitialValues}
                validationSchema={supportLoginSchema}
                onSubmit={handleSubmit}
            >
                {({ isSubmitting, status }) => (
                    <Form noValidate className="mt-5 flex w-full flex-col gap-4 768:mt-7 768:gap-5.5">
                        {status ? <p role="alert" className="rounded-lg border border-whero-red/30 bg-red-50 px-4 py-3 font-lato text-sm text-whero-red">{status}</p> : null}
                        {/* ----------------------------------------------- Fields + Button ----------------------------------------------- */}

                        <div className="flex w-full flex-col gap-4 768:gap-5.5">
                            {/* Email field: the error message shows below it if validation fails */}
                            <div className="w-full">
                                <label
                                    htmlFor="email"
                                    className="mb-1 block font-poppins text-base font-medium text-charcoal-gray 768:text-[22px]"
                                >
                                    Email
                                </label>
                                <Field
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="write your email"
                                    className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-santas-grey focus:border-azul 768:py-3.75 768:text-lg"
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
                                    className="mb-1 block font-poppins text-base font-medium text-charcoal-gray 768:text-[22px]"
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
                                        className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 pr-12 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-santas-grey focus:border-azul 768:py-3.75 768:text-lg [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute right-4.25 top-1/2 -translate-y-1/2"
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

                            {/* Disabled while the form is submitting so it can't be clicked twice */}
                            <Button
                                type="submit"
                                variant="unstyled"
                                size="unstyled"
                                disabled={isSubmitting}
                                className="w-full rounded-[15px] bg-vivid-purple py-3 font-poppins text-xl font-normal text-white shadow-formBtn disabled:opacity-60 768:py-3.75 768:text-[25px]"
                            >
                                Sign In
                            </Button>
                        </div>

                        {/* ----------------------------------------------- Links ----------------------------------------------- */}

                        <div className="flex w-full flex-col items-center gap-3 768:gap-4.5">
                            {/* Opens the support forgot password page */}
                            <Link
                                to="/auth/support-forgot-password"
                                className="text-center font-lato text-base font-medium text-biloxi-blue hover:underline 768:text-lg"
                            >
                                Forgot Password ?
                            </Link>

                            {/* Opens the support register page */}
                            <p className="text-center font-lato text-base text-cool-gray 768:text-lg">
                                Support accounts are provisioned by an administrator.
                            </p>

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

export default Support;
