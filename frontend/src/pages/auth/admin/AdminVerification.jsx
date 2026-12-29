// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState, useEffect } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import shieldIcon from "../../../assets/icons/auth/sheild_white.svg";
import clockIcon from "../../../assets/icons/auth/clock.svg";
import Button from "../../../components/common/Button";
import GoBack from "../../../components/auth/doctor/GoBack";
import { OtpInput } from "../../../components/auth/admin/OtpInput";
import { OTP_SECONDS, formatTime } from "../../../utils/auth/otp";
import { adminVerificationInitialValues } from "../../../formik/initialValues/auth.initialvalues";
import { adminVerificationSchema } from "../../../formik/validationSchema/auth.validation";

const AdminVerification = () => {
    // -------------------------------------------------------- All States ----------------------------------------------------//

    // Seconds left before the OTP expires
    const [timeLeft, setTimeLeft] = useState(OTP_SECONDS);

    // -------------------------------------------------------- useEffect : Countdown timer ----------------------------------------------------//

    useEffect(() => {
        if (timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => Math.max(0, prev - 1));
        }, 1000);

        // Clear the timer when the time changes or the page closes, so it doesn't run twice
        return () => clearInterval(timer);
    }, [timeLeft]);

    // -------------------------------------------------------- Handler Functions : form submit and resend OTP ----------------------------------------------------//

    // Frontend only: OTP verification backend is not connected yet
    const handleSubmit = (values, { setSubmitting }) => {
        // call your API here with values.otp.join("")
        setSubmitting(false);
    };

    // Resend OTP (connect the resend API here)
    const handleResendOtp = (resetForm) => {
        // The resend button works only after the timer is over
        if (timeLeft > 0) return;

        resetForm();
        setTimeLeft(OTP_SECONDS);
    };

    return (
        <div className="w-full">
            {/* ----------------------------------------------- Header ----------------------------------------------- */}

            <header className="flex w-full flex-col items-center gap-3 768:gap-5.5">
                <div className="flex w-full flex-col items-center gap-5 768:gap-8">
                    <div className="rounded-lg bg-tomato-bisque p-5">
                        <img src={shieldIcon} alt="Admin shield" className="size-15 object-contain" />
                    </div>

                    <h1 className="text-center font-lato text-2xl font-bold text-black 768:text-[32px]">
                        Verify Your Identity
                    </h1>
                </div>

                <p className="w-full text-center font-lato text-base text-cool-gray 768:w-2/5 768:text-lg">
                    Enter the 6-digit OTP sent to your phone number and email
                </p>
            </header>

            {/* ----------------------------------------------- Verification Form ----------------------------------------------- */}

            <Formik
                initialValues={adminVerificationInitialValues}
                validationSchema={adminVerificationSchema}
                onSubmit={handleSubmit}
            >
                {({ resetForm, isSubmitting }) => (
                    <Form noValidate className="w-full">
                        {/* ----------------------------------------------- OTP Boxes + Timer ----------------------------------------------- */}

                        <div className="mt-6 flex w-full flex-col items-center gap-4 768:mt-9 768:gap-5">
                            {/* The typed digits are saved in the formik "otp" value */}
                            <Field name="otp">
                                {({ field, form }) => (
                                    <OtpInput
                                        value={field.value}
                                        onChange={(otp) => form.setFieldValue("otp", otp)}
                                    />
                                )}
                            </Field>

                            <ErrorMessage
                                name="otp"
                                component="p"
                                className="text-center font-lato text-sm text-coral-red"
                            />

                            <div className="flex items-center justify-center gap-2.5 font-lato text-base text-cool-gray 768:text-lg">
                                <img src={clockIcon} alt="" className="size-6 shrink-0" />
                                <span>Time remaining: {formatTime(timeLeft)}</span>
                            </div>
                        </div>

                        {/* ----------------------------------------------- Button + Resend + Note ----------------------------------------------- */}

                        <div className="mt-6 flex w-full flex-col items-center gap-5 768:mt-8 768:gap-7">
                            <Button
                                type="submit"
                                variant="unstyled"
                                size="unstyled"
                                disabled={isSubmitting}
                                className="w-full rounded-[15px] bg-linear-to-r from-tomato-bisque to-fall-river py-3 font-poppins text-xl font-normal text-white shadow-formBtn disabled:opacity-60 768:py-3.75 768:text-[25px]"
                            >
                                Sign In
                            </Button>

                            {/* Resend OTP: disabled until the timer is over */}
                            <button
                                type="button"
                                disabled={timeLeft > 0}
                                onClick={() => handleResendOtp(resetForm)}
                                className={`text-center font-lato text-base text-azul 768:text-lg ${timeLeft > 0 ? "cursor-default" : "cursor-pointer hover:underline"}`}
                            >
                                Resend OTP {timeLeft > 0 ? "available after timer expires" : " "}
                            </button>

                            <div className="flex w-full items-center justify-center rounded-lg border border-pale-blue bg-ghost-blue/40 p-2.5">
                                <p className="text-center font-lato text-sm font-medium text-charcoal-gray">
                                    <span className="text-azul">Note</span>: You cannot proceed to the next step until OTP verification is
                                    successful. The OTP will expire after the time limit. Limited retry
                                    attempts are allowed.
                                </p>
                            </div>
                        </div>

                        {/* ----------------------------------------------- Back Link ----------------------------------------------- */}

                        <GoBack to="/auth/admin" className="mt-6 justify-center 768:mt-9" />
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default AdminVerification;