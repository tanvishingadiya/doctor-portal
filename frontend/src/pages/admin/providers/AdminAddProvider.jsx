
// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Fragment } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useNavigate } from "react-router-dom";
import Breadcrumb from "../../../components/admin/common/Breadcrumb";
import Button from "../../../components/common/Button";
import FileUpload from "../../../components/admin/common/FileUpload.jsx";
import CountryStateFields from "../../../components/auth/doctor/CountryStateFields";
import { addProviderInitialValues } from "../../../formik/initialValues/admin.initialvalues";
import { addProviderSchema } from "../../../formik/validationSchema/admin.validation";
import calendarIcon from "../../../assets/icons/admin/calendar_icon.svg";

const AdminAddProvider = () => {
    // -------------------------------------------------------- All States ----------------------------------------------------//
    const navigate = useNavigate();

    // -------------------------------------------------------- Handler Functions ----------------------------------------------------//

    // Frontend only: the backend is not connected yet, so it only goes back to the providers list
    const handleSubmit = () => {
        // call your API here, then go back to the providers list
        navigate("/admin/providers");
    };

    return (
        <div className="flex w-full flex-col gap-4 768:gap-6">
            {/* ----------------------------------------------- Breadcrumb ----------------------------------------------- */}

            <Breadcrumb items={[{ label: "Provider", to: "/admin/providers" }, { label: "Add Provider" }]} />

            {/* ----------------------------------------------- Form Card ----------------------------------------------- */}

            <div className="w-full rounded-2xl bg-himalayan-white p-4 768:px-[3.5%] 768:py-8">
                <Formik
                    initialValues={addProviderInitialValues}
                    validationSchema={addProviderSchema}
                    onSubmit={handleSubmit}
                >
                    <Form noValidate className="flex w-full flex-col gap-6 768:gap-7.5">

                        {/* ----------------------------------------------- Account Information ----------------------------------------------- */}

                        <section className="flex w-full flex-col gap-4 768:gap-6">
                            <h2 className="font-poppins text-lg font-medium text-black 768:text-xl">Account Information</h2>

                            <div className="grid w-full grid-cols-1 gap-x-[5.5%] gap-y-5 768:grid-cols-2 768:gap-y-8">

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="firstName" className="font-poppins text-base text-black 768:text-lg">
                                        First Name <span className="ml-1 text-red">*</span>
                                    </label>
                                    <Field
                                        id="firstName"
                                        name="firstName"
                                        type="text"
                                        placeholder="Enter first name"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue768:py-3.5"
                                    />
                                    <ErrorMessage name="firstName" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="lastName" className="font-poppins text-base text-black 768:text-lg">
                                        Last Name <span className="ml-1 text-red">*</span>
                                    </label>
                                    <Field
                                        id="lastName"
                                        name="lastName"
                                        type="text"
                                        placeholder="Enter last name"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue768:py-3.5"
                                    />
                                    <ErrorMessage name="lastName" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="phone" className="font-poppins text-base text-black 768:text-lg">
                                        Phone Number <span className="ml-1 text-red">*</span>
                                    </label>
                                    <Field
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        maxLength={14}
                                        placeholder="Enter phone number"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue768:py-3.5"
                                    />
                                    <ErrorMessage name="phone" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="email" className="font-poppins text-base text-black 768:text-lg">
                                        Email Address <span className="ml-1 text-red">*</span>
                                    </label>
                                    <Field
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="Enter Email"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue768:py-3.5"
                                    />
                                    <ErrorMessage name="email" component="p" className="font-poppins text-sm text-red" />
                                </div>

                            </div>
                        </section>

                        {/* ----------------------------------------------- Professional Details ----------------------------------------------- */}

                        <section className="flex w-full flex-col gap-4 768:gap-6">
                            <h2 className="font-poppins text-lg font-medium text-black 768:text-xl">Professional Details</h2>

                            <div className="grid w-full grid-cols-1 gap-x-[5.5%] gap-y-5 768:grid-cols-2 768:gap-y-8">

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="licenseNumber" className="font-poppins text-base text-black 768:text-lg">
                                        Medical License Number <span className="ml-1 text-red">*</span>
                                    </label>
                                    <Field
                                        id="licenseNumber"
                                        name="licenseNumber"
                                        type="text"
                                        placeholder="Enter license number"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5"
                                    />
                                    <ErrorMessage name="licenseNumber" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="issuingAuthority" className="font-poppins text-base text-black 768:text-lg">
                                        Issuing Authority <span className="ml-1 text-red">*</span>
                                    </label>
                                    <Field
                                        id="issuingAuthority"
                                        name="issuingAuthority"
                                        type="text"
                                        placeholder="State Medical Council / Medical Board"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5"
                                    />
                                    <ErrorMessage name="issuingAuthority" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                <CountryStateFields
                                    variant="admin"
                                    countryName="licenseCountry"
                                    stateName="licenseState"
                                    countryLabel="Country of License"
                                    stateLabel="State of License"
                                />

                                {/* Issue date, start date and expiry date */}
                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="licenseIssueDate" className="font-poppins text-base text-black 768:text-lg">
                                        License Issue Date <span className="ml-1 text-red">*</span>
                                    </label>
                                    <div className="relative w-full">
                                        <Field
                                            id="licenseIssueDate"
                                            name="licenseIssueDate"
                                            type="date"
                                            className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-16 font-poppins text-base text-black outline-none focus:border-biloxi-blue 768:py-3.5 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-14.25 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                                        />
                                        <span className="pointer-events-none absolute right-0 top-0 flex h-full w-14.25 items-center justify-center rounded-r-xl border-l-[0.5px] border-armoury">
                                            <img src={calendarIcon} alt="" aria-hidden="true" className="size-5 object-contain" />
                                        </span>
                                    </div>
                                    <ErrorMessage name="licenseIssueDate" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="licenseStartDate" className="font-poppins text-base text-black 768:text-lg">
                                        License Start Date <span className="ml-1 text-red">*</span>
                                    </label>
                                    <div className="relative w-full">
                                        <Field
                                            id="licenseStartDate"
                                            name="licenseStartDate"
                                            type="date"
                                            className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-16 font-poppins text-base text-black outline-none focus:border-biloxi-blue 768:py-3.5 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-14.25 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                                        />
                                        <span className="pointer-events-none absolute right-0 top-0 flex h-full w-14.25 items-center justify-center rounded-r-xl border-l-[0.5px] border-armoury">
                                            <img src={calendarIcon} alt="" aria-hidden="true" className="size-5 object-contain" />
                                        </span>
                                    </div>
                                    <ErrorMessage name="licenseStartDate" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="licenseExpiryDate" className="font-poppins text-base text-black 768:text-lg">
                                        License Expiry Date <span className="ml-1 text-red">*</span>
                                    </label>
                                    <div className="relative w-full">
                                        <Field
                                            id="licenseExpiryDate"
                                            name="licenseExpiryDate"
                                            type="date"
                                            className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-16 font-poppins text-base text-black outline-none focus:border-biloxi-blue 768:py-3.5 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-14.25 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                                        />
                                        <span className="pointer-events-none absolute right-0 top-0 flex h-full w-14.25 items-center justify-center rounded-r-xl border-l-[0.5px] border-armoury">
                                            <img src={calendarIcon} alt="" aria-hidden="true" className="size-5 object-contain" />
                                        </span>
                                    </div>
                                    <ErrorMessage name="licenseExpiryDate" component="p" className="font-poppins text-sm text-red" />
                                </div>

                            </div>
                        </section>

                        {/* ----------------------------------------------- Practice Information ----------------------------------------------- */}

                        <section className="flex w-full flex-col gap-4 768:gap-6">
                            <h2 className="font-poppins text-lg font-medium text-black 768:text-xl">Practice Information</h2>

                            <div className="grid w-full grid-cols-1 gap-x-[5.5%] gap-y-5 768:grid-cols-2 768:gap-y-8">

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="clinicName" className="font-poppins text-base text-black 768:text-lg">
                                        Clinic / Hospital Name
                                    </label>
                                    <Field
                                        id="clinicName"
                                        name="clinicName"
                                        type="text"
                                        placeholder="Enter clinic or hospital name"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5"
                                    />
                                    <ErrorMessage name="clinicName" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                <CountryStateFields
                                    variant="admin"
                                    countryName="practiceCountry"
                                    stateName="practiceState"
                                    countryLabel="Country of Practice"
                                    stateLabel="State of Practice"
                                />

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="languagesSpoken" className="font-poppins text-base text-black 768:text-lg">
                                        Languages Spoken <span className="ml-1 text-red">*</span>
                                    </label>
                                    <Field
                                        id="languagesSpoken"
                                        name="languagesSpoken"
                                        type="text"
                                        placeholder="e.g., English, Hindi, Spanish"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5"
                                    />
                                    <ErrorMessage name="languagesSpoken" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="consultationFee" className="font-poppins text-base text-black 768:text-lg">
                                        Consultation Fee (USD/INR) <span className="ml-1 text-red">*</span>
                                    </label>
                                    <Field
                                        id="consultationFee"
                                        name="consultationFee"
                                        type="text"
                                        inputMode="decimal"
                                        placeholder="Enter fee amount"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5"
                                    />
                                    <ErrorMessage name="consultationFee" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                <div className="flex w-full flex-col gap-2.5">
                                    <p className="font-poppins text-base text-black 768:text-lg">
                                        Consultation Types Enabled <span className="ml-1 text-red">*</span>
                                    </p>

                                    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 768:py-3.75">
                                        <label className="flex cursor-pointer items-center gap-3 font-lato text-base text-black">
                                            <Field
                                                type="radio"
                                                name="consultationType"
                                                value="video"
                                                className="size-5.5 cursor-pointer accent-biloxi-blue"
                                            />
                                            <span>Video Consultation</span>
                                        </label>

                                        <label className="flex cursor-pointer items-center gap-3 font-lato text-base text-black">
                                            <Field
                                                type="radio"
                                                name="consultationType"
                                                value="audio"
                                                className="size-5.5 cursor-pointer accent-biloxi-blue"
                                            />
                                            <span>Audio Consultation</span>
                                        </label>

                                        <label className="flex cursor-pointer items-center gap-3 font-lato text-base text-black">
                                            <Field
                                                type="radio"
                                                name="consultationType"
                                                value="chat"
                                                className="size-5.5 cursor-pointer accent-biloxi-blue"
                                            />
                                            <span>Chat Consultation</span>
                                        </label>
                                    </div>

                                    <ErrorMessage name="consultationType" component="p" className="font-poppins text-sm text-red" />
                                </div>

                            </div>
                        </section>

                        {/* ----------------------------------------------- Documents ----------------------------------------------- */}

                        <section className="flex w-full flex-col gap-4 768:gap-6">
                            <h2 className="font-poppins text-lg font-medium text-black 768:text-xl">Documents</h2>

                            <div className="grid w-full grid-cols-1 gap-x-[5.5%] gap-y-5 768:grid-cols-2 768:gap-y-8">
                                <FileUpload label="Medical License Document" required />
                                <FileUpload label="Qualification Certificates" required />
                                <FileUpload label="Government ID" />
                            </div>
                        </section>

                        {/* ----------------------------------------------- Submit Button ----------------------------------------------- */}

                        <div className="flex w-full justify-end">
                            <Button
                                type="submit"
                                variant="unstyled"
                                size="unstyled"
                                className="w-full whitespace-nowrap rounded-[15px] bg-biloxi-blue py-3.75 font-poppins text-xl font-normal text-white hover:bg-primaryBlueHover 768:w-1/4 1920:w-[13.2%]"
                            >
                                Add Doctor
                            </Button>
                        </div>
                    </Form>
                </Formik>
            </div>
        </div>
    );
};

export default AdminAddProvider;
