// -------------------------------------------------------- All imports ----------------------------------------------------//
import { ErrorMessage, Field, Form, Formik } from "formik";
import supportIcon from "../../../assets/icons/auth/headphone_white.svg";
import Button from "../../../components/common/Button";
import GoBack from "../../../components/auth/doctor/GoBack";
import { supportForgotPasswordInitialValues } from "../../../formik/initialValues/auth.initialvalues";
import { supportForgotPasswordSchema } from "../../../formik/validationSchema/auth.validation";

const SupportForgotPassword = () => {
    // -------------------------------------------------------- Handler Functions : form submit ----------------------------------------------------//

    // Frontend only: password reset backend is not connected yet
    const handleSubmit = (values, { setSubmitting }) => {
        // call your API here with values.email
        setSubmitting(false);
    };

    return (
        <div className="w-full">
            {/* ----------------------------------------------- Header ----------------------------------------------- */}

            <header className="flex w-full flex-col items-center gap-3 768:gap-5.5">
                <div className="flex w-full flex-col items-center gap-5 768:gap-8">
                    <div className="rounded-lg bg-vivid-purple p-5">
                        <img src={supportIcon} alt="Support" className="size-15 object-contain" />
                    </div>

                    <h1 className="text-center font-lato text-2xl font-bold text-black 768:text-[32px]">
                        Reset Password
                    </h1>
                </div>

                <p className="text-center font-lato text-base text-cool-gray 768:text-lg">
                    Enter your registered email to receive a reset link
                </p>
            </header>

            {/* ----------------------------------------------- Reset Form ----------------------------------------------- */}

            <Formik
                initialValues={supportForgotPasswordInitialValues}
                validationSchema={supportForgotPasswordSchema}
                onSubmit={handleSubmit}
            >
                {({ isSubmitting }) => (
                    <Form noValidate className="mt-5 flex w-full flex-col gap-4 768:mt-7 768:gap-5.5">
                        {/* ----------------------------------------------- Email + Button ----------------------------------------------- */}

                        <div className="flex w-full flex-col gap-4 768:gap-13.25">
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

                            {/* Disabled while the form is submitting so it can't be clicked twice */}
                            <Button
                                type="submit"
                                variant="unstyled"
                                size="unstyled"
                                disabled={isSubmitting}
                                className="w-full rounded-[15px] bg-vivid-purple py-3 font-poppins text-xl font-normal text-white shadow-formBtn disabled:opacity-60 768:py-3.75 768:text-[25px]"
                            >
                                Send Reset Link
                            </Button>
                        </div>

                        {/* ----------------------------------------------- Back Link ----------------------------------------------- */}

                        <GoBack to="/auth/support" label="Back to Login" className="justify-center" />
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default SupportForgotPassword;