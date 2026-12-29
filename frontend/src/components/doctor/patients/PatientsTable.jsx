
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";

import PatientChip from "./PatientChip";
import PatientRowActions from "./PatientRowActions";

// Common styling for table headings and cell text.
const TH =
    "px-3 text-left 2xl:px-6 font-poppins text-[18px] font-medium text-liberty-blue";
const TD = "font-lato text-[16px] leading-[19px] text-dim-grey";

// Show allergies with a gray chip when there are no allergies;
// otherwise, use a red chip.
const allergyTone = (allergy) => (allergy === "None" ? "gray" : "red");

// Desktop patient table for larger screens.
//  Smaller screens use PatientCards. 
const PatientsTable = ({ patients, onView, onEdit }) => (
    <div className="hidden w-full min-w-0 rounded-[14px] bg-white py-[10px] xl:block">
        <div className="relative w-full overflow-x-auto px-[14px]">
            <table className="w-full min-w-0 table-fixed border-collapse">
                {/* Column headings. */}
                <thead>
                    <tr className="h-[68px] border-b border-child-of-light">
                        <th scope="col" className={`${TH} w-[12.4%]`}>Patient ID</th>
                        <th scope="col" className={`${TH} w-[23%]`}>Patient</th>
                        <th scope="col" className={`${TH} w-[12%]`}>State</th>
                        <th scope="col" className={`${TH} w-[19.8%]`}>Conditions</th>
                        <th scope="col" className={`${TH} w-[18.4%]`}>Allergies</th>
                        <th scope="col" className={`${TH} w-[12.7%]`}>
                            <span className="sr-only">Actions</span>
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {/* displays a table row for every patient. */}
                    {patients.length > 0 ? (
                        patients.map((patient) => (
                            <tr
                                key={patient.id}
                                className="h-[80px] border-b border-child-of-light last:border-b-0 hover:bg-frost-white"
                            >
                                {/* Patient ID also opens the patient's overview. */}
                                <td className="whitespace-nowrap px-3 2xl:px-6">
                                    <button
                                        type="button"
                                        onClick={() => onView(patient)}
                                        className={`${TD} cursor-pointer hover:text-royal-blue hover:underline`}
                                    >
                                        {patient.id}
                                    </button>
                                </td>

                                {/* Patient avatar, name, and age. */}
                                <td className="px-3 2xl:px-6">
                                    <button
                                        type="button"
                                        onClick={() => onView(patient)}
                                        className="flex cursor-pointer items-center gap-3 text-left 2xl:gap-6"
                                    >
                                        <img
                                            src={patientAvatar}
                                            alt=""
                                            className="h-[50px] w-[50px] shrink-0 rounded-full object-cover"
                                        />

                                        <span className="flex min-w-0 flex-col gap-[3px]">
                                            <span className={`${TD} whitespace-nowrap`}>{patient.name}</span>
                                            <span className={`${TD} whitespace-nowrap`}>Age : {patient.age}</span>
                                        </span>
                                    </button>
                                </td>

                                {/* Patient's state. */}
                                <td className={`${TD} whitespace-nowrap px-3 2xl:px-6`}>
                                    {patient.state}
                                </td>

                                {/* Display each medical condition as a blue chip. */}
                                <td className="px-3 2xl:px-6">
                                    <div className="flex flex-wrap items-center gap-[10px]">
                                        {patient.conditions.map((condition, index) => (
                                            <PatientChip
                                                key={`${patient.id}-c-${index}`}
                                                tone="blue"
                                                size="lg"
                                            >
                                                {condition}
                                            </PatientChip>
                                        ))}
                                    </div>
                                </td>

                                {/* Display allergies with their corresponding chip colour. */}
                                <td className="px-3 2xl:px-6">
                                    <div className="flex flex-wrap items-center gap-[10px]">
                                        {patient.allergies.map((allergy, index) => (
                                            <PatientChip
                                                key={`${patient.id}-a-${index}`}
                                                tone={allergyTone(allergy)}
                                                size="lg"
                                            >
                                                {allergy}
                                            </PatientChip>
                                        ))}
                                    </div>
                                </td>

                                {/* View and edit actions for the current patient. */}
                                <td className="px-3 2xl:px-6">
                                    <PatientRowActions
                                        patient={patient}
                                        onView={onView}
                                        onEdit={onEdit}
                                    />
                                </td>
                            </tr>
                        ))
                    ) : (
                        // Show a message when the patient list is empty.
                        <tr>
                            <td
                                colSpan={6}
                                className="px-5 py-12 text-center font-lato text-[16px] text-dim-grey"
                            >
                                No patients found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
);

export default PatientsTable;
