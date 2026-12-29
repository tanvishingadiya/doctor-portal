// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorMessage, Field, Form, Formik } from "formik";
import supportIcon from "../../../assets/icons/auth/headphone_white.svg";
import eyeIcon from "../../../assets/icons/admin/eye.svg";
import closeEyeIcon from "../../../assets/icons/admin/close_eye.svg";
import Button from "../../../components/common/Button";
import { supportRegisterInitialValues } from "../../../formik/initialValues/auth.initialvalues";
import { supportRegisterSchema } from "../../../formik/validationSchema/auth.validation";

// -------------------------------------------------------- Form fields ----------------------------------------------------//

// Fields that are fixed, so they stay here and not in the data folder
const textFields = [
    { name: "fullName", label: "Full Name", type: "text", placeholder: "write your full name" },
    { name: "email", label: "Email", type: "email", placeholder: "write your email" },
    { name: "phone", label: "Phone Number", type: "tel", placeholder: "write your phone number" },
];

const passwordFields = [
    { name: "password", label: "Password", placeholder: "write your password" },
    { name: "confirmPassword", label: "Confirm Password", placeholder: "write your password again" },
];

const SupportRegister = () => {
    // -------------------------------------------------------- All Hooks ----------------------------------------------------//

    // Used to move to the login page after registering
    const navigate = useNavigate();

    // -------------------------------------------------------- All States ----------------------------------------------------//

    // True when that password field is visible, false when it is hidden
    const [visiblePasswords, setVisiblePasswords] = useState({ password: false, confirmPassword: false });

    // -------------------------------------------------------- Handler Functions ----------------------------------------------------//

    // Eye button: shows or hides the password of that field only
    const handleTogglePassword = (name) =>
        setVisiblePasswords((prev) => ({ ...prev, [name]: !prev?.[name] }));

    // Frontend only: call your register API here, then go to the login page
    const handleSubmit = () => navigate("/auth/support");

    return (
        <div className="w-full">
            {/* ----------------------------------------------- Header ----------------------------------------------- */}

            <header className="flex w-full flex-col items-center gap-3 768:gap-5.5">
                <div className="flex w-full flex-col items-center gap-5 768:gap-8">
                    <div className="rounded-lg bg-vivid-purple p-5">
                        <img src={supportIcon} alt="Support" className="size-15 object-contain" />
                    </div>

                    <h1 className="text-center font-lato text-2xl font-bold text-black 768:text-[32px]">
                        Support Register
                    </h1>
                </div>

                <p className="text-center font-lato text-base text-cool-gray 768:text-lg">
                    Create your support account
                </p>
            </header>

            {/* ----------------------------------------------- Register Form ----------------------------------------------- */}

            <Formik
                initialValues={supportRegisterInitialValues}
                validationSchema={supportRegisterSchema}
                onSubmit={handleSubmit}
            >
                {({ isSubmitting }) => (
                    <Form noValidate className="mt-5 flex w-full flex-col gap-4 768:mt-7 768:gap-5.5">
                        {/* ----------------------------------------------- Fields + Button ----------------------------------------------- */}

                        <div className="flex w-full flex-col gap-4 768:gap-5.5">
                            {/* Name, email and phone: the error message shows below each field */}
                            {textFields?.map((field) => (
                                <div key={field?.name} className="w-full">
                                    <label
                                        htmlFor={field?.name}
                                        className="mb-1 block font-poppins text-base font-medium text-charcoal-gray 768:text-[22px]"
                                    >
                                        {field?.label}
                                    </label>
                                    <Field
                                        id={field?.name}
                                        name={field?.name}
                                        type={field?.type}
                                        placeholder={field?.placeholder}
                                        className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-santas-grey focus:border-azul 768:py-3.75 768:text-lg"
                                    />
                                    <ErrorMessage
                                        name={field?.name}
                                        component="p"
                                        className="mt-1 font-lato text-sm text-whero-red"
                                    />
                                </div>
                            ))}

                            {/* Password and confirm password: each has its own eye button */}
                            {passwordFields?.map((field) => (
                                <div key={field?.name} className="w-full">
                                    <label
                                        htmlFor={field?.name}
                                        className="mb-1 block font-poppins text-base font-medium text-charcoal-gray 768:text-[22px]"
                                    >
                                        {field?.label}
                                    </label>

                                    <div className="relative w-full">
                                        {/* The two [&::-ms-...] classes hide the extra eye that Microsoft Edge adds to password inputs */}
                                        <Field
                                            id={field?.name}
                                            name={field?.name}
                                            type={visiblePasswords?.[field?.name] ? "text" : "password"}
                                            placeholder={field?.placeholder}
                                            className="w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 pr-12 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-santas-grey focus:border-azul 768:py-3.75 768:text-lg [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleTogglePassword(field?.name)}
                                            aria-label={visiblePasswords?.[field?.name] ? "Hide password" : "Show password"}
                                            className="absolute right-4.25 top-1/2 -translate-y-1/2"
                                        >
                                            <img
                                                src={visiblePasswords?.[field?.name] ? closeEyeIcon : eyeIcon}
                                                alt=""
                                                className="size-5 object-contain"
                                            />
                                        </button>
                                    </div>

                                    <ErrorMessage
                                        name={field?.name}
                                        component="p"
                                        className="mt-1 font-lato text-sm text-whero-red"
                                    />
                                </div>
                            ))}

                            {/* Disabled while the form is submitting so it can't be clicked twice */}
                            <Button
                                type="submit"
                                variant="unstyled"
                                size="unstyled"
                                disabled={isSubmitting}
                                className="w-full rounded-[15px] bg-vivid-purple py-3 font-poppins text-xl font-normal text-white shadow-formBtn disabled:opacity-60 768:py-3.75 768:text-[25px]"
                            >
                                Register
                            </Button>
                        </div>

                        {/* ----------------------------------------------- Links ----------------------------------------------- */}

                        {/* Opens the support login page */}
                        <p className="text-center font-lato text-base text-cool-gray 768:text-lg">
                            Already have an account ?{" "}
                            <Link to="/auth/support" className="text-azul hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default SupportRegister;