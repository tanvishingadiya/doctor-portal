// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useNavigate } from "react-router-dom";
import Breadcrumb from "../../../components/admin/common/Breadcrumb";
import Button from "../../../components/common/Button";
import plusIcon from "../../../assets/icons/admin/plus_icon.svg";
import CountryStateFields from "../../../components/auth/doctor/CountryStateFields";
import { patientAccountFields, patientSelectFields, patientAddressFields, insuranceOptions, } from "../../../data/admin/PatientsData";
import { addPatientInitialValues } from "../../../formik/initialValues/auth.initialvalues";
import { addPatientSchema } from "../../../formik/validationSchema/auth.validation";
import calendarIcon from "../../../assets/icons/admin/calendar_icon.svg";
import dropdownIcon from "../../../assets/icons/auth/dropdown_icon.svg";

// -------------------------------------------------------- Main Component ---------------------------------------------------- //

const AdminAddPatient = () => {
    // Used to return to the patients list after adding a new patient
    const navigate = useNavigate();

    return (
        <div className="flex w-full flex-col gap-4 768:gap-6">
            {/* ----------------------------------------------- Breadcrumb ----------------------------------------------- */}

            {/* Navigation trail at the top linking back to the Patients list */}
            <Breadcrumb items={[{ label: "Patients", to: "/admin/patients" }, { label: "Add Patient" }]} />

            {/* ----------------------------------------------- Registration Form Card ----------------------------------------------- */}

            <div className="w-full rounded-2xl bg-himalayan-white p-4 768:px-[3.5%] 768:py-8">
                {/* Formik handles field state, Yup validation, and navigating back on valid submit */}
                <Formik
                    initialValues={addPatientInitialValues}
                    validationSchema={addPatientSchema}
                    onSubmit={() => navigate("/admin/patients")}
                >
                    <Form noValidate className="flex w-full flex-col gap-6 768:gap-7.5">
                        {/* ----------------------------------------------- Account & Identity Information ----------------------------------------------- */}

                        <section className="flex w-full flex-col gap-4 768:gap-6">
                            <h2 className="font-poppins text-lg font-medium text-black 768:text-xl">
                                Account &amp; Identity Information
                            </h2>

                            <div className="grid w-full grid-cols-1 gap-x-[5.5%] gap-y-5 768:grid-cols-2 768:gap-y-8">
                                {/* Basic account inputs (name, email, phone, etc.) rendered from config */}
                                {patientAccountFields?.map(({ name, label, placeholder, type, maxLength }) => (
                                    <div key={name} className="flex w-full flex-col gap-2.5">
                                        <label htmlFor={name} className="font-poppins text-base text-black 768:text-lg">
                                            {label} <span className="ml-1 text-red">*</span>
                                        </label>
                                        <Field
                                            id={name}
                                            name={name}
                                            type={type}
                                            maxLength={maxLength}
                                            placeholder={placeholder}
                                            className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5"
                                        />
                                        <ErrorMessage name={name} component="p" className="font-poppins text-sm text-red" />
                                    </div>
                                ))}

                                {/* Country and state dropdowns side-by-side */}
                                <CountryStateFields variant="admin" />
                            </div>
                        </section>

                        {/* ----------------------------------------------- Personal Information ----------------------------------------------- */}

                        <section className="flex w-full flex-col gap-4 768:gap-6">
                            <h2 className="font-poppins text-lg font-medium text-black 768:text-xl">
                                Personal Information
                            </h2>

                            <div className="grid w-full grid-cols-1 gap-x-[5.5%] gap-y-5 768:grid-cols-2 768:gap-y-8">
                                {/* Date of Birth field with a custom calendar icon overlay on the right */}
                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="dob" className="font-poppins text-base text-black 768:text-lg">
                                        Date of Birth <span className="ml-1 text-red">*</span>
                                    </label>

                                    <div className="relative w-full">
                                        {/* Native date input hides the default browser icon so the full box opens the picker */}
                                        <Field
                                            id="dob"
                                            name="dob"
                                            type="date"
                                            className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-16 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                                        />

                                        {/* Decorative calendar icon box pinned to the right edge */}
                                        <div className="pointer-events-none absolute right-0 top-0 flex h-full w-14.25 items-center justify-center rounded-r-xl border-l-[0.5px] border-armoury">
                                            <img src={calendarIcon} alt="" aria-hidden="true" className="size-5 object-contain" />
                                        </div>
                                    </div>

                                    <ErrorMessage name="dob" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                {/* Gender and Blood Group dropdowns */}
                                {patientSelectFields?.map(({ name, label, placeholder, options, showChevron }) => (
                                    <div key={name} className="flex w-full flex-col gap-2.5">
                                        <label htmlFor={name} className="font-poppins text-base text-black 768:text-lg">
                                            {label} <span className="ml-1 text-red">*</span>
                                        </label>

                                        <div className="relative w-full">
                                            <Field name={name}>
                                                {({ field }) => (
                                                    <select
                                                        {...field}
                                                        id={name}
                                                        className={`w-full cursor-pointer appearance-none rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-16 font-poppins text-base outline-none focus:border-biloxi-blue 768:py-3.5 ${field.value ? "text-black" : "text-dove-grey"}`}
                                                    >
                                                        <option value="" disabled>
                                                            {placeholder}
                                                        </option>
                                                        {options.map((option) => (
                                                            <option key={option.value} value={option.value} className="text-black">
                                                                {option.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}
                                            </Field>

                                            {/* Custom dropdown arrow box shown on the right when enabled */}
                                            {showChevron && (
                                                <div className="pointer-events-none absolute right-0 top-0 flex h-full w-14.25 items-center justify-center rounded-r-xl border-l-[0.5px] border-armoury">
                                                    <img src={dropdownIcon} alt="" aria-hidden="true" className="size-5 object-contain" />
                                                </div>
                                            )}
                                        </div>

                                        <ErrorMessage name={name} component="p" className="font-poppins text-sm text-red" />
                                    </div>
                                ))}

                                {/* Emergency contact phone number */}
                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="emergencyContact" className="font-poppins text-base text-black 768:text-lg">
                                        Emergency Contact Number <span className="ml-1 text-red">*</span>
                                    </label>
                                    <Field
                                        id="emergencyContact"
                                        name="emergencyContact"
                                        type="text"
                                        inputMode="tel"
                                        placeholder="Enter emergency contact"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5"
                                    />
                                    <ErrorMessage name="emergencyContact" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                {/* Optional emergency contact person name */}
                                <div className="flex w-full flex-col gap-2.5">
                                    <label htmlFor="emergencyName" className="font-poppins text-base text-black 768:text-lg">
                                        Emergency Contact Name
                                    </label>
                                    <Field
                                        id="emergencyName"
                                        name="emergencyName"
                                        type="text"
                                        placeholder="Enter contact person name"
                                        className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5"
                                    />
                                    <ErrorMessage name="emergencyName" component="p" className="font-poppins text-sm text-red" />
                                </div>
                            </div>
                        </section>

                        {/* ----------------------------------------------- Address & Health Information ----------------------------------------------- */}

                        <section className="flex w-full flex-col gap-4 768:gap-6">
                            <h2 className="font-poppins text-lg font-medium text-black 768:text-xl">
                                Address &amp; Health Information
                            </h2>

                            <div className="grid w-full grid-cols-1 gap-x-[5.5%] gap-y-5 768:grid-cols-2 768:gap-y-8">
                                {/* Address fields (street, city, postal code, etc.) */}
                                {patientAddressFields?.map(({ name, label, placeholder, type, maxLength }) => (
                                    <div key={name} className="flex w-full flex-col gap-2.5">
                                        <label htmlFor={name} className="font-poppins text-base text-black 768:text-lg">
                                            {label} <span className="ml-1 text-red">*</span>
                                        </label>
                                        <Field
                                            id={name}
                                            name={name}
                                            type={type}
                                            maxLength={maxLength}
                                            placeholder={placeholder}
                                            className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5"
                                        />
                                        <ErrorMessage name={name} component="p" className="font-poppins text-sm text-red" />
                                    </div>
                                ))}

                                {/* Health Insurance Status radio options */}
                                <div className="flex w-full flex-col gap-2.5">
                                    <p className="font-poppins text-base text-black 768:text-lg">
                                        Health Insurance Status <span className="ml-1 text-red">*</span>
                                    </p>

                                    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 768:py-3.75">
                                        {insuranceOptions?.map(({ value, label }) => (
                                            <label key={value} className="flex cursor-pointer items-center gap-3 font-lato text-base text-black">
                                                <Field
                                                    type="radio"
                                                    name="insuranceStatus"
                                                    value={value}
                                                    className="size-5.5 cursor-pointer accent-biloxi-blue"
                                                />
                                                <span>{label}</span>
                                            </label>
                                        ))}
                                    </div>

                                    <ErrorMessage name="insuranceStatus" component="p" className="font-poppins text-sm text-red" />
                                </div>

                                {/* Optional Service Key textarea spanning across both columns on desktop */}
                                <div className="flex w-full flex-col gap-2.5 768:col-span-2">
                                    <label htmlFor="serviceKey" className="font-poppins text-base text-black 768:text-lg">
                                        Service Key
                                    </label>
                                    <Field
                                        as="textarea"
                                        id="serviceKey"
                                        name="serviceKey"
                                        placeholder="Enter service key if you have one"
                                        className="min-h-27 w-full resize-none rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5"
                                    />
                                    <ErrorMessage name="serviceKey" component="p" className="font-poppins text-sm text-red" />
                                </div>
                            </div>
                        </section>

                        {/* ----------------------------------------------- Submit Action ----------------------------------------------- */}

                        {/* Submit button aligned to the bottom right */}
                        <div className="flex w-full justify-end">
                            <Button
                                type="submit"
                                variant="primary"
                                size="md"
                                shine={true}
                                className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-[15px] bg-biloxi-blue py-3.75 font-poppins text-[18px] font-normal text-white hover:bg-primaryBlueHover 768:w-1/4 1920:w-[13.2%]"
                            >
                                <img src={plusIcon} alt="" aria-hidden="true" className="size-5 shrink-0" />
                                <span>Add Patient</span>
                            </Button>
                        </div>
                    </Form>
                </Formik>
            </div>
        </div>
    );
};

// -------------------------------------------------------- Export ---------------------------------------------------- //
export default AdminAddPatient;