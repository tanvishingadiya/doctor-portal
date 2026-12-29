// -------------------------------------------------------- All imports ----------------------------------------------------//
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useNavigate } from "react-router-dom";
import Breadcrumb from "../../components/admin/common/Breadcrumb";
import FormButton from "../../components/auth/doctor/FormButton";
import CountryStateFields from "../../components/auth/doctor/CountryStateFields";
import {
    patientAccountFields,
    patientSelectFields,
    patientAddressFields,
    insuranceOptions,
} from "../../data/admin/PatientsData";
import calendarIcon from "../../assets/icons/admin/calendar_icon.svg";
import dropdownIcon from "../../assets/icons/auth/dropdown_icon.svg";
// TODO: import your initial values and schema once they are ready
// import { addPatientInitialValues } from "../../formik/initialValues/admin.initialvalues";
// import { addPatientSchema } from "../../formik/validationSchema/admin.validation";

// -------------------------------------------------------- Shared class names ----------------------------------------------------//

// Same classes as the Add Provider page
const sectionClass = "flex w-full flex-col gap-4 768:gap-6";
const headingClass = "font-poppins text-lg font-medium text-black 768:text-xl";
const gridClass = "grid w-full grid-cols-1 gap-x-[5.5%] gap-y-5 768:grid-cols-2 768:gap-y-8";
const fieldClass = "flex w-full flex-col gap-2.5";
const labelClass = "font-poppins text-base text-black 768:text-lg";
const inputClass =
    "w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5";
const errorClass = "font-poppins text-sm text-red";

const AdminAddPatient = () => {
    // -------------------------------------------------------- All Hooks ----------------------------------------------------//

    // Used to go back to the patients list after the form is submitted
    const navigate = useNavigate();

    // -------------------------------------------------------- Handler Functions : form submit ----------------------------------------------------//

    // Frontend only: the backend is not connected yet, so it only logs the values
    // call your API here, then go back to the patients list
    const handleSubmit = () => {
        navigate("/admin/patients");
    };

    return (
        <div className="flex w-full flex-col gap-4 768:gap-6">
            {/* ----------------------------------------------- Breadcrumb ----------------------------------------------- */}

            {/* Patients > Add Patient: "Patients" is a link back to the list */}
            <Breadcrumb items={[{ label: "Patients", to: "/admin/patients" }, { label: "Add Patient" }]} />

            {/* ----------------------------------------------- Form Card ----------------------------------------------- */}

            <div className="w-full rounded-2xl bg-himalayan-white p-4 768:px-[3.5%] 768:py-8">
                <Formik
                    enableReinitialize={true}
                    initialValues={{}} // TODO: replace with addPatientInitialValues
                    // validationSchema={addPatientSchema} // TODO: add your schema
                    onSubmit={handleSubmit}
                >
                    <Form noValidate className="flex w-full flex-col gap-6 768:gap-7.5">
                        {/* ----------------------------------------------- Account & Identity Information ----------------------------------------------- */}

                        <section className={sectionClass}>
                            <h2 className={headingClass}>Account &amp; Identity Information</h2>

                            <div className={gridClass}>
                                {/* First name, last name, phone, email */}
                                {patientAccountFields?.map(({ name, label, placeholder, type, maxLength }) => (
                                    <div key={name} className={fieldClass}>
                                        <label htmlFor={name} className={labelClass}>
                                            {label} <span className="ml-1 text-red">*</span>
                                        </label>
                                        <Field
                                            id={name}
                                            name={name}
                                            type={type}
                                            maxLength={maxLength}
                                            placeholder={placeholder}
                                            className={inputClass}
                                        />
                                        <ErrorMessage name={name} component="p" className={errorClass} />
                                    </div>
                                ))}

                                {/* Country and state: gives two fields, side by side (admin look) */}
                                <CountryStateFields variant="admin" />
                            </div>
                        </section>

                        {/* ----------------------------------------------- Personal Information ----------------------------------------------- */}

                        <section className={sectionClass}>
                            <h2 className={headingClass}>Personal Information</h2>

                            <div className={gridClass}>
                                {/* Date of birth: the browser's own calendar button is stretched over the whole box and hidden, so a click anywhere opens the calendar and our own icon is shown instead */}
                                <div className={fieldClass}>
                                    <label htmlFor="dob" className={labelClass}>
                                        Date of Birth <span className="ml-1 text-red">*</span>
                                    </label>

                                    <div className="relative w-full">
                                        <Field
                                            id="dob"
                                            name="dob"
                                            type="date"
                                            className="w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-16 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                                        />

                                        {/* Calendar icon on the right: pointer-events-none so a click goes through to the date box */}
                                        <div className="pointer-events-none absolute right-0 top-0 flex h-full w-14.25 items-center justify-center rounded-r-xl border-l-[0.5px] border-armoury">
                                            <img src={calendarIcon} alt="" aria-hidden="true" className="size-5 object-contain" />
                                        </div>
                                    </div>

                                    <ErrorMessage name="dob" component="p" className={errorClass} />
                                </div>

                                {/* Gender and blood group dropdowns */}
                                {patientSelectFields?.map(({ name, label, placeholder, options, showChevron }) => (
                                    <div key={name} className={fieldClass}>
                                        <label htmlFor={name} className={labelClass}>
                                            {label} <span className="ml-1 text-red">*</span>
                                        </label>

                                        <div className="relative w-full">
                                            {/* appearance-none removes the browser's default arrow. pr-16 keeps space on the right for the chevron */}
                                            <Field name={name}>
                                                {({ field }) => (
                                                    <select
                                                        {...field}
                                                        id={name}
                                                        className={`w-full cursor-pointer appearance-none rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-16 font-poppins text-base outline-none focus:border-biloxi-blue 768:py-3.5 ${field.value ? "text-black" : "text-dove-grey"}`}
                                                    >
                                                        {/* Placeholder option: shown first and cannot be selected again */}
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

                                            {/* Chevron box: set showChevron to true in PatientsData.js to show it */}
                                            {showChevron && (
                                                <div className="pointer-events-none absolute right-0 top-0 flex h-full w-14.25 items-center justify-center rounded-r-xl border-l-[0.5px] border-armoury">
                                                    <img src={dropdownIcon} alt="" aria-hidden="true" className="size-5 object-contain" />
                                                </div>
                                            )}
                                        </div>

                                        <ErrorMessage name={name} component="p" className={errorClass} />
                                    </div>
                                ))}

                                {/* Emergency contact number: plain input, inputMode shows the phone keyboard on phones */}
                                <div className={fieldClass}>
                                    <label htmlFor="emergencyContactNumber" className={labelClass}>
                                        Emergency Contact Number <span className="ml-1 text-red">*</span>
                                    </label>
                                    <Field
                                        id="emergencyContactNumber"
                                        name="emergencyContactNumber"
                                        type="text"
                                        inputMode="tel"
                                        placeholder="Enter emergency contact"
                                        className={inputClass}
                                    />
                                    <ErrorMessage name="emergencyContactNumber" component="p" className={errorClass} />
                                </div>

                                {/* Emergency contact name: optional, so there is no red star */}
                                <div className={fieldClass}>
                                    <label htmlFor="emergencyContactName" className={labelClass}>
                                        Emergency Contact Name
                                    </label>
                                    <Field
                                        id="emergencyContactName"
                                        name="emergencyContactName"
                                        type="text"
                                        placeholder="Enter contact person name"
                                        className={inputClass}
                                    />
                                    <ErrorMessage name="emergencyContactName" component="p" className={errorClass} />
                                </div>
                            </div>
                        </section>

                        {/* ----------------------------------------------- Address & Health Information ----------------------------------------------- */}

                        <section className={sectionClass}>
                            <h2 className={headingClass}>Address &amp; Health Information</h2>

                            <div className={gridClass}>
                                {/* Full address, zipcode, location (state) */}
                                {patientAddressFields?.map(({ name, label, placeholder, type, maxLength }) => (
                                    <div key={name} className={fieldClass}>
                                        <label htmlFor={name} className={labelClass}>
                                            {label} <span className="ml-1 text-red">*</span>
                                        </label>
                                        <Field
                                            id={name}
                                            name={name}
                                            type={type}
                                            maxLength={maxLength}
                                            placeholder={placeholder}
                                            className={inputClass}
                                        />
                                        <ErrorMessage name={name} component="p" className={errorClass} />
                                    </div>
                                ))}

                                {/* Health insurance status: one option can be selected */}
                                <div className={fieldClass}>
                                    <p className={labelClass}>
                                        Health Insurance Status <span className="ml-1 text-red">*</span>
                                    </p>

                                    {/* 768:py-3.75 keeps the row as high as the input box next to it (54px in Figma): 15px + 24px line + 15px */}
                                    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 768:py-3.75">
                                        {insuranceOptions?.map(({ value, label }) => (
                                            <label key={value} className="flex cursor-pointer items-center gap-3 font-lato text-base text-black">
                                                <Field
                                                    type="radio"
                                                    name="hasInsurance"
                                                    value={value}
                                                    className="size-5.5 cursor-pointer accent-biloxi-blue"
                                                />
                                                <span>{label}</span>
                                            </label>
                                        ))}
                                    </div>

                                    <ErrorMessage name="hasInsurance" component="p" className={errorClass} />
                                </div>

                                {/* Service key: optional, spans both columns */}
                                <div className={`${fieldClass} 768:col-span-2`}>
                                    <label htmlFor="serviceKey" className={labelClass}>
                                        Service Key
                                    </label>
                                    <Field
                                        as="textarea"
                                        id="serviceKey"
                                        name="serviceKey"
                                        placeholder="Enter service key if you have one"
                                        className={`${inputClass} min-h-27 resize-none`}
                                    />
                                    <ErrorMessage name="serviceKey" component="p" className={errorClass} />
                                </div>
                            </div>
                        </section>

                        {/* ----------------------------------------------- Submit Button ----------------------------------------------- */}

                        {/* Right side on tablet and up, full width on phones. Figma: 177 x 58, which is 13.2% of the form width */}
                        <div className="flex w-full justify-end">
                            <FormButton
                                type="submit"
                                variant="solid"
                                fullWidth={false}
                                className="w-full whitespace-nowrap 768:w-1/4 1920:w-[13.2%]"
                            >
                                + Add Patient
                            </FormButton>
                        </div>
                    </Form>
                </Formik>
            </div>
        </div>
    );
};

export default AdminAddPatient;