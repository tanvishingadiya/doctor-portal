import { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage, useFormikContext } from "formik";
import profileInitialValues from "../../../formik/initialValues/profileInitialValues";
import profileValidationSchema from "../../../formik/validationSchema/profileValidationSchema";
import dropdownIcon from "../../../assets/icons/auth/dropdown_icon.svg";
import malephoto from "../../../assets/images/doctor/patient_avatar.png";
import Button from "../../../components/common/Button";
import { getPatientProfile, updatePatientProfile } from "../../../services/patient/profileService";
import { authStore } from "../../../services/store/authStore";

/* ---------- Dropdown data ---------- */

const countryOptions = [
    { value: "India", label: "India" },
    { value: "USA", label: "USA" },
    { value: "Canada", label: "Canada" },
    { value: "Australia", label: "Australia" },
];

const genderOptions = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "other", label: "Other" },
];

const bloodGroupOptions = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

/* ---------- Shared styles (from Figma) ---------- */

// Card: bg , radius 16, padding 0 32 32
const sectionClass =
    "w-full rounded-[16px] bg-himalayan-white px-[32px] pb-[32px]";

// Header row: height 74, bottom border 1px 
const sectionHeaderClass =
    "flex h-[74px] w-full items-center border-b border-dim-grey";

// Heading: Poppins 500 / 20 / 30
const headingClass =
    "font-poppins text-[20px] font-medium leading-[30px] text- black-rock";

// Fields stack: header to first item 32, gap between fields 22
const fieldsStackClass = "mt-[32px] flex w-full flex-col gap-[22px]";

// Label: Lato 500 / 18 / 22, gap to input 4
const labelClass =
    "mb-[4px] block font-lato text-[18px] font-medium leading-[22px] text- black-rock";

// Input: h54, bg , border 1px, radius 10, text padding 13
const inputClass =
    "h-[54px] w-full rounded-[10px] border border-overcast-concrete bg-white/[30%] px-[13px] font-lato text-[16px] font-medium leading-[19px] text- black-rock outline-none placeholder:text-rainy-grey focus:border-biloxi-blue";

// Select: same as input + room for caret box (57px)
// Placeholder option ("Select ...") shows in , real options stay black
const selectClass = `${inputClass} cursor-pointer appearance-none pr-[67px] has-[option[value='']:checked]:text-rainy-grey [&>option]:text- black-rock`;

// Caret box: 57 x 54, left border 0.5px
const caretBoxClass =
    "pointer-events-none absolute right-0 top-0 flex h-[54px] w-[57px] items-center justify-center rounded-r-[10px] border-l-[0.5px] border-overcast-concrete";

// Validation error text (shown under the field)
const errorClass = "mt-[3px] font-lato text-[13px] text-red-500";

const Required = () => <span className="text-red">*</span>;

const InsuranceFields = () => {
    const { values } = useFormikContext();
    if (values.healthInsuranceStatus !== "haveInsurance") return null;
    const insuranceFields = [
        ["insuranceNumber", "Insurance Number", "text"],
        ["policyHolder", "Policy Holder", "text"],
        ["coverageType", "Coverage Type", "text"],
        ["validFrom", "Valid From", "date"],
        ["validUntil", "Valid Until", "date"],
    ];
    return <div className="flex w-full flex-col gap-[22px]">
        {insuranceFields.map(([name, label, type]) => <div className="w-full" key={name}>
            <label htmlFor={name} className={labelClass}>{label}</label>
            <Field id={name} name={name} type={type} className={inputClass} />
            <ErrorMessage name={name} component="p" className={errorClass} />
        </div>)}
    </div>;
};

const Profile = () => {
    const [initialValues, setInitialValues] = useState(profileInitialValues);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        let active = true;
        getPatientProfile()
            .then((profile) => {
                if (!active) return;
                setInitialValues({
                    ...profileInitialValues,
                    firstName: profile.first_name || "",
                    lastName: profile.last_name || "",
                    phoneNumber: profile.phone || "",
                    emailAddress: profile.email || "",
                    country: profile.country || "",
                    state: profile.state || "",
                    dateOfBirth: profile.date_of_birth ? String(profile.date_of_birth).slice(0, 10) : "",
                    gender: profile.gender || "",
                    bloodGroup: profile.blood_group || "",
                    emergencyContactNumber: profile.emergency_contact_number || "",
                    emergencyContactName: profile.emergency_contact_name || "",
                    fullAddress: profile.full_address || "",
                    zipcode: profile.zipcode || "",
                    locationState: profile.location_state || "",
                    healthInsuranceStatus: profile.has_insurance ? "haveInsurance" : "noInsurance",
                    insuranceNumber: profile.insurance_number || "",
                    policyHolder: profile.policy_holder || "",
                    coverageType: profile.coverage_type || "",
                    validFrom: profile.valid_from ? String(profile.valid_from).slice(0, 10) : "",
                    validUntil: profile.valid_until ? String(profile.valid_until).slice(0, 10) : "",
                    serviceKey: profile.service_key || "",
                });
            })
            .catch((error) => {
                if (active) setLoadError(error.message || "Could not load your profile.");
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    const handleSubmit = async (values, { setSubmitting, setStatus }) => {
        setStatus(undefined);
        try {
            const hasInsurance = values.healthInsuranceStatus === "haveInsurance";
            const updated = await updatePatientProfile({
                first_name: values.firstName.trim(),
                last_name: values.lastName.trim(),
                phone: values.phoneNumber.trim(),
                country: values.country,
                state: values.state.trim(),
                date_of_birth: values.dateOfBirth || null,
                gender: values.gender,
                blood_group: values.bloodGroup || null,
                emergency_contact_number: values.emergencyContactNumber.trim(),
                emergency_contact_name: values.emergencyContactName.trim() || null,
                full_address: values.fullAddress.trim(),
                zipcode: values.zipcode.trim(),
                location_state: values.locationState.trim(),
                has_insurance: hasInsurance,
                service_key: values.serviceKey.trim() || null,
                ...(hasInsurance ? { insurance: {
                    insurance_number: values.insuranceNumber.trim(),
                    policy_holder: values.policyHolder.trim(),
                    coverage_type: values.coverageType.trim(),
                    valid_from: values.validFrom || null,
                    valid_until: values.validUntil || null,
                } } : {}),
            });
            const session = authStore.getSession();
            if (session) {
                authStore.setSession({
                    token: session.token,
                    user: { ...session.user, first_name: updated.first_name, last_name: updated.last_name },
                });
            }
            setInitialValues((current) => ({
                ...current,
                firstName: updated.first_name || "",
                lastName: updated.last_name || "",
                phoneNumber: updated.phone || "",
                country: updated.country || "",
                state: updated.state || "",
            }));
            setStatus({ type: "success", message: "Profile saved." });
        } catch (error) {
            setStatus({ type: "error", message: error.message || "Could not save your profile." });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-6 text-sm text-dim-grey" role="status">Loading your profile…</div>;

    return (
        <div className="h-fit w-full overflow-visible bg-white px-[20px] pt-[30px]">
            {loadError && <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red">{loadError}</p>}
            <Formik
                enableReinitialize
                initialValues={initialValues}
                validationSchema={profileValidationSchema}
                onSubmit={handleSubmit}
            >
                {/* gap between cards: 26 */}
                <Form noValidate className="flex w-full flex-col gap-[26px]">
                    <FormikStatus />
                    {/* ================= Personal Information ================= */}
                    <section className={sectionClass}>
                        <div className={sectionHeaderClass}>
                            <h2 className={headingClass}>Personal Information</h2>
                        </div>

                        {/* Profile Image (header to image 32, image 100 high, image to fields 20) */}
                        <div className="mt-[32px] flex w-full justify-center">
                            <div className="relative h-[100px] w-[109px]">
                                <div className="absolute left-[-1px] top-0 h-[100px] w-[100px] overflow-hidden rounded-full bg-lilac-murmur">
                                    <img
                                        src={malephoto}
                                        alt="Profile"
                                        className="h-full w-full object-cover"
                                    />
                                </div>

                            </div>
                        </div>

                        <div className="mt-[20px] flex w-full flex-col gap-[22px]">
                            {/* First Name */}
                            <div className="w-full">
                                <label htmlFor="firstName" className={labelClass}>
                                    First Name <Required />
                                </label>
                                <Field
                                    id="firstName"
                                    name="firstName"
                                    type="text"
                                    placeholder="Enter first name"
                                    className={inputClass}
                                />
                                <ErrorMessage name="firstName" component="p" className={errorClass} />
                            </div>

                            {/* Last Name */}
                            <div className="w-full">
                                <label htmlFor="lastName" className={labelClass}>
                                    Last Name <Required />
                                </label>
                                <Field
                                    id="lastName"
                                    name="lastName"
                                    type="text"
                                    placeholder="Enter last name"
                                    className={inputClass}
                                />
                                <ErrorMessage name="lastName" component="p" className={errorClass} />
                            </div>

                            {/* Phone Number */}
                            <div className="w-full">
                                <label htmlFor="phoneNumber" className={labelClass}>
                                    Phone Number <Required />
                                </label>
                                <Field
                                    id="phoneNumber"
                                    name="phoneNumber"
                                    type="tel"
                                    placeholder="Enter phone number"
                                    className={inputClass}
                                />
                                <ErrorMessage name="phoneNumber" component="p" className={errorClass} />
                            </div>

                            {/* Email Address */}
                            <div className="w-full">
                                <label htmlFor="emailAddress" className={labelClass}>
                                    Email Address <Required />
                                </label>
                                <Field
                                    id="emailAddress"
                                    name="emailAddress"
                                    type="email"
                                    placeholder="Enter email"
                                    readOnly
                                    title="Email changes require the email verification flow."
                                    className={inputClass}
                                />
                                <ErrorMessage name="emailAddress" component="p" className={errorClass} />
                            </div>

                            {/* Country dropdown and editable state field; no dependent dropdown logic */}
                            <div className="flex flex-col gap-[22px]">
                                <div className="w-full">
                                    <label htmlFor="country" className={labelClass}>Country <Required /></label>
                                    <div className="relative w-full">
                                        <Field as="select" id="country" name="country" className={selectClass}>
                                            <option value="" disabled>Select country</option>
                                            {countryOptions.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </Field>
                                        <div className={caretBoxClass}>
                                            <img src={dropdownIcon} alt="" aria-hidden="true" className="h-2 w-4" />
                                        </div>
                                    </div>
                                    <ErrorMessage name="country" component="p" className={errorClass} />
                                </div>
                                <div className="w-full">
                                    <label htmlFor="state" className={labelClass}>State / Region <Required /></label>
                                    <Field id="state" name="state" type="text" placeholder="Enter state" className={inputClass} />
                                    <ErrorMessage name="state" component="p" className={errorClass} />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* ================= Professional Details ================= */}
                    <section className={sectionClass}>
                        <div className={sectionHeaderClass}>
                            <h2 className={headingClass}>Professional Details</h2>
                        </div>

                        <div className={fieldsStackClass}>
                            {/* Date of Birth (click anywhere on the field opens the calendar).
                                "required" + invalid:text-rainy-grey = grey "mm/dd/yyyy" until a date is picked */}
                            <div className="w-full">
                                <label htmlFor="dateOfBirth" className={labelClass}>
                                    Date of Birth <Required />
                                </label>
                                <Field
                                    id="dateOfBirth"
                                    name="dateOfBirth"
                                    type="date"
                                    required
                                    max={new Date().toISOString().split("T")[0]}
                                    onClick={(e) => e.target.showPicker?.()}
                                    className={`${inputClass} cursor-pointer invalid:text-rainy-grey`}
                                />
                                <ErrorMessage name="dateOfBirth" component="p" className={errorClass} />
                            </div>

                            {/* Gender */}
                            <div className="w-full">
                                <label htmlFor="gender" className={labelClass}>
                                    Gender <Required />
                                </label>

                                <div className="relative w-full">
                                    <Field as="select"
                                        id="gender"
                                        name="gender"
                                        className={selectClass}
                                    >
                                        <option value="" disabled>
                                            Select gender
                                        </option>
                                        {genderOptions.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </Field>

                                    <div className={caretBoxClass}>
                                        <img
                                            src={dropdownIcon}
                                            alt=""
                                            aria-hidden="true"
                                            className="h-2 w-4"
                                        />
                                    </div>
                                </div>

                                <ErrorMessage name="gender" component="p" className={errorClass} />
                            </div>

                            {/* Blood Group (no asterisk in Figma, optional) */}
                            <div className="w-full">
                                <label htmlFor="bloodGroup" className={labelClass}>
                                    Blood Group
                                </label>

                                <div className="relative w-full">
                                    <Field as="select"
                                        id="bloodGroup"
                                        name="bloodGroup"
                                        className={selectClass}
                                    >
                                        <option value="" disabled>
                                            Select blood group
                                        </option>
                                        {bloodGroupOptions.map((group) => (
                                            <option key={group} value={group}>
                                                {group}
                                            </option>
                                        ))}
                                    </Field>

                                    <div className={caretBoxClass}>
                                        <img
                                            src={dropdownIcon}
                                            alt=""
                                            aria-hidden="true"
                                            className="h-2 w-4"
                                        />
                                    </div>
                                </div>

                                <ErrorMessage name="bloodGroup" component="p" className={errorClass} />
                            </div>

                            {/* Emergency Contact Number */}
                            <div className="w-full">
                                <label htmlFor="emergencyContactNumber" className={labelClass}>
                                    Emergency Contact Number <Required />
                                </label>
                                <Field
                                    id="emergencyContactNumber"
                                    name="emergencyContactNumber"
                                    type="tel"
                                    placeholder="Enter emergency contact"
                                    className={inputClass}
                                />
                                <ErrorMessage name="emergencyContactNumber" component="p" className={errorClass} />
                            </div>

                            {/* Emergency Contact Name */}
                            <div className="w-full">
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

                    {/* ================= Address & Health Information ================= */}
                    <section className={sectionClass}>
                        <div className={sectionHeaderClass}>
                            <h2 className={headingClass}>Address &amp; Health Information</h2>
                        </div>

                        <div className={fieldsStackClass}>
                            {/* Full Address */}
                            <div className="w-full">
                                <label htmlFor="fullAddress" className={labelClass}>
                                    Full Address <Required />
                                </label>
                                <Field
                                    id="fullAddress"
                                    name="fullAddress"
                                    type="text"
                                    placeholder="Enter full address"
                                    className={inputClass}
                                />
                                <ErrorMessage name="fullAddress" component="p" className={errorClass} />
                            </div>

                            {/* Zipcode */}
                            <div className="w-full">
                                <label htmlFor="zipcode" className={labelClass}>
                                    Zipcode <Required />
                                </label>
                                <Field
                                    id="zipcode"
                                    name="zipcode"
                                    type="text"
                                    placeholder="Enter zipcode"
                                    className={inputClass}
                                />
                                <ErrorMessage name="zipcode" component="p" className={errorClass} />
                            </div>

                            {/* Location */}
                            <div className="w-full">
                                <label htmlFor="locationState" className={labelClass}>
                                    Location (State) <Required />
                                </label>
                                <Field
                                    id="locationState"
                                    name="locationState"
                                    type="text"
                                    placeholder="Enter location"
                                    className={inputClass}
                                />
                                <ErrorMessage name="locationState" component="p" className={errorClass} />
                            </div>

                            {/* Health Insurance (padding 10 0, gap 16, options gap 14) */}
                            <div className="w-full py-[10px]">
                                <p className="mb-[16px] font-lato text-[18px] font-medium leading-[22px] text- black-rock">
                                    Health Insurance Status <Required />
                                </p>

                                <div className="flex w-full flex-wrap items-center gap-x-[14px] gap-y-[10px]">
                                    {[
                                        { id: "haveInsurance", label: "I have insurance" },
                                        { id: "noInsurance", label: "No insurance" },
                                    ].map((option) => (
                                        <label
                                            key={option.id}
                                            htmlFor={option.id}
                                            className="relative flex cursor-pointer items-center gap-[12px] font-lato text-[16px] font-normal leading-[19px] text- black-rock"
                                        >
                                            <Field
                                                id={option.id}
                                                name="healthInsuranceStatus"
                                                type="radio"
                                                value={option.id}
                                                className="peer sr-only"
                                            />
                                            {/* 22px circle, 2px border; checked: border + 16px dot */}
                                            <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 border-overcast-concrete bg-white/30 after:block after:h-[16px] after:w-[16px] after:scale-0 after:rounded-full after:bg-biloxi-blue after:transition-transform peer-checked:border-biloxi-blue peer-checked:bg-white peer-checked:after:scale-100" />
                                            {option.label}
                                        </label>
                                    ))}
                                </div>

                                <ErrorMessage name="healthInsuranceStatus" component="p" className={errorClass} />
                            </div>

                            <InsuranceFields />

                            {/* Service Key (Figma box is 70px high, placeholder sits at the top) */}
                            <div className="w-full">
                                <label htmlFor="serviceKey" className={labelClass}>
                                    Service Key
                                </label>
                                <Field
                                    as="textarea"
                                    rows={1}
                                    id="serviceKey"
                                    name="serviceKey"
                                    placeholder="Enter service key if you have one"
                                    className={`${inputClass} h-[70px] resize-none pt-[11px]`}
                                />
                                <ErrorMessage name="serviceKey" component="p" className={errorClass} />
                            </div>

                            {/* Save Button */}
                            <div className="flex w-full justify-center pt-[14px]">
                                <Button
                                    type="submit"
                                    shine
                                    className="h-[60px] w-[218px] rounded-[15px] bg-biloxi-blue font-lato text-[20px] font-normal leading-[30px] text-white cursor-pointer">
                                    Save Changes
                                </Button>
                            </div>
                        </div>
                    </section>
                </Form>
            </Formik>
        </div>
    );
};

const FormikStatus = () => {
    const { status, isSubmitting } = useFormikContext();
    if (!status && !isSubmitting) return null;
    return <p role={status?.type === "error" ? "alert" : "status"} className={status?.type === "error" ? "rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red" : "rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700"}>
        {isSubmitting ? "Saving profile…" : status?.message}
    </p>;
};

export default Profile;
