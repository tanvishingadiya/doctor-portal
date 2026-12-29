import { useEffect, useMemo } from "react";
import { Field, Form, Formik, useFormikContext } from "formik";
import { Link } from "react-router-dom";
import searchIcon from "../../../assets/icons/general/search.svg";
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";
import eyeIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import { getWorkspacePath } from "./Breadcrumb";
import { patientPickerInitialValues } from "../../../formik/initialValues/prescription.initialvalues";
import Pagination from "../common/Pagination";

const thClass = "px-6 py-5 text-left font-poppins text-lg font-medium text-liberty-blue";
const tdText = "font-lato text-base text-dim-grey";

const hasAllergies = (patient) => patient.allergies.length > 0 && !patient.allergies.includes("None");


const PatientPickerContent = ({ patients, onSelect, onFiltersChange, page, total, totalPages, onPageChange }) => {
    const { values, setFieldValue } = useFormikContext();
    const { search, allergyFilter } = values;

    useEffect(() => { onFiltersChange?.({ search, allergy: allergyFilter }); }, [search, allergyFilter, onFiltersChange]);

    const visiblePatients = useMemo(() => {
        const text = search.toLowerCase().trim();

        return patients.filter((patient) => {
            const matchesSearch = patient.id.toLowerCase().includes(text) || patient.name.toLowerCase().includes(text);
            const matchesAllergy =
                allergyFilter === "all" ||
                (allergyFilter === "allergies" && hasAllergies(patient)) ||
                (allergyFilter === "none" && !hasAllergies(patient));

            return matchesSearch && matchesAllergy;
        });
    }, [patients, search, allergyFilter]);

    const toggleFilter = (value) => setFieldValue("allergyFilter", allergyFilter === value ? "all" : value);

    const filterClass = (active) =>
        `flex h-[52px] cursor-pointer items-center whitespace-nowrap rounded-[14px] border bg-white px-4 font-poppins text-base transition ${
            active ? "border-light-sky-blue text-azul" : "border-bellflower-blue text-dim-grey"
        }`;

    return (
        <Form noValidate className="flex w-full flex-col gap-6 rounded-[16px] bg-himalayan-white p-3 640:p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                    <button type="button" onClick={() => toggleFilter("allergies")} aria-pressed={allergyFilter === "allergies"} className={filterClass(allergyFilter === "allergies")}>
                        Has allergies
                    </button>
                    <button type="button" onClick={() => toggleFilter("none")} aria-pressed={allergyFilter === "none"} className={filterClass(allergyFilter === "none")}>
                        No allergies
                    </button>
                </div>

                <div className="flex h-[56px] w-full items-center gap-3 rounded-[14px] border border-bellflower-blue bg-white px-4 1024:w-[560px]">
                    <img src={searchIcon} alt="" aria-hidden="true" className="h-6 w-6 shrink-0 object-contain" />
                    <Field
                        type="text"
                        name="search"
                        placeholder="Patient name & Patient ID"
                        aria-label="Search patients by name or patient ID"
                        className="w-full bg-transparent font-lato text-base text-dim-grey caret-black outline-none placeholder:text-dim-grey"
                    />
                </div>
            </div>

            <div className="w-full rounded-[14px] bg-white py-2">
                <div className="w-full overflow-x-auto px-3">
                    <table className="w-full min-w-[960px] table-fixed border-collapse">
                        <thead>
                            <tr className="h-[64px] border-b border-child-of-light">
                                <th className={`${thClass} w-[13%]`}>Patient ID</th>
                                <th className={`${thClass} w-[24%]`}>Patient</th>
                                <th className={`${thClass} w-[13%]`}>State</th>
                                <th className={`${thClass} w-[22%]`}>Conditions</th>
                                <th className={`${thClass} w-[20%]`}>Allergies</th>
                                <th className={`${thClass} w-[8%]`} aria-label="Actions" />
                            </tr>
                        </thead>

                        <tbody>
                            {visiblePatients.length > 0 ? (
                                visiblePatients.map((patient) => (
                                    <tr
                                        key={patient.id}
                                        onClick={() => onSelect(patient)}
                                        className="h-[80px] cursor-pointer border-b border-child-of-light last:border-b-0 hover:bg-frost-white"
                                    >
                                        <td className="whitespace-nowrap px-6 py-2">
                                            <span className={tdText}>{patient.id}</span>
                                        </td>

                                        <td className="px-6 py-2">
                                            <div className="flex items-center gap-5">
                                                <img src={patientAvatar} alt="" className="h-[50px] w-[50px] shrink-0 rounded-full object-cover" />
                                                <div className="flex w-full flex-col gap-1">
                                                    <p className={`${tdText} m-0 whitespace-nowrap`}>{patient.name}</p>
                                                    <p className={`${tdText} m-0 whitespace-nowrap`}>Age : {patient.age}</p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="whitespace-nowrap px-6 py-2">
                                            <span className={tdText}>{patient.state}</span>
                                        </td>

                                        <td className="px-6 py-2">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                {patient.conditions.map((condition) => (
                                                    <span
                                                        key={condition}
                                                        className="inline-flex items-center justify-center whitespace-nowrap rounded border border-light-sky-blue bg-ghost-blue px-5 py-1 font-lato text-base text-azul"
                                                    >
                                                        {condition}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>

                                        <td className="px-6 py-2">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                {patient.allergies.map((allergy) => (
                                                    <span
                                                        key={allergy}
                                                        className={`inline-flex items-center justify-center whitespace-nowrap rounded border px-5 py-1 font-lato text-base ${
                                                            allergy === "None"
                                                                ? "border-nickel-gray bg-crystal-bell text-nickel-gray"
                                                                : "border-salmon-pink bg-light-pink-rose text-firebrick-red"
                                                        }`}
                                                    >
                                                        {allergy}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>

                                        <td className="px-6 py-2">
                                            <Link
                                                to={getWorkspacePath(patient.id)}
                                                onClick={(event) => event.stopPropagation()}
                                                aria-label={`Open prescriptions of ${patient.id}`}
                                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded hover:bg-child-of-light"
                                            >
                                                <img src={eyeIcon} alt="" aria-hidden="true" className="h-7 w-7 object-contain" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-5 py-12 text-center font-lato text-base text-dim-grey">
                                        No patients found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            <Pagination page={page} pageSize={10} total={total} totalPages={totalPages} onPageChange={onPageChange} />
        </Form>
    );
};

// Search + allergy filter are Formik values; there is nothing to submit
const PatientPicker = (props) => (
    <Formik enableReinitialize initialValues={patientPickerInitialValues} onSubmit={() => {}}>
        <PatientPickerContent {...props} />
    </Formik>
);

export default PatientPicker;
