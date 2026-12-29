//imports
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";

import PatientChip from "./PatientChip";
import PatientRowActions from "./PatientRowActions";

// Common styling for the labels displayed inside each patient card.
const LABEL =
    "font-lato text-[13px] text-always-indigo sm:text-[14px]";

/** Phone / tablet / small laptop version of the patient table (screens < xl). */
const PatientCards = ({ patients, onView, onEdit }) => (
    <div className="flex w-full min-w-0 flex-col gap-3 xl:hidden">
        {/* Display patient cards when patient records are available. */}
        {patients.length > 0 ? (
            patients.map((patient) => (
                <article
                    key={patient.id}
                    className="min-w-0 rounded-[12px] border border-bellflower-blue bg-white p-3 sm:rounded-[14px] sm:p-5"
                >
                    <div className="flex items-center gap-3">
                        {/* Clicking the patient details opens that patient's overview. */}
                        <button
                            type="button"
                            onClick={() => onView(patient)}
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                        >
                            {/* Use the patients avatar img */}
                            <img
                                src={patientAvatar}
                                alt=""
                                className="h-11 w-11 shrink-0 rounded-full object-cover sm:h-[50px] sm:w-[50px]"
                            />

                            <span className="min-w-0">
                                <span className="block truncate font-poppins text-[15px] font-medium text-liberty-blue sm:text-[17px]">
                                    {patient.name}
                                </span>

                                <span className={`${LABEL} block`}>
                                    Age: {patient.age}
                                </span>

                                <span className={`${LABEL} block break-all`}>
                                    {patient.id}
                                </span>
                            </span>
                        </button>

                        {/* Provides the view and edit actions for this patient. */}
                        <PatientRowActions
                            patient={patient}
                            onView={onView}
                            onEdit={onEdit}
                        />
                    </div>

                    <div className="my-3 border-t border-child-of-light" />

                    {/* State, Conditions, and Allergies display*/}
                      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,0.9fr)] items-start gap-x-1 gap-y-3">
                        <div className="flex min-w-0 flex-col items-start gap-2">
                            <span className={LABEL}>State</span>
                            <span className="max-w-full break-words font-lato text-[13px] text-dim-grey sm:text-[14px]">
                                {patient.state}
                            </span>
                        </div>

                        {/* Display each medical condition as a blue chip. */}
                        <div className="flex min-w-0 flex-col items-start gap-2">
                            <span className={LABEL}>Conditions</span>
                              <div className="flex min-w-0 flex-wrap items-start justify-center gap-1">
                                {patient.conditions.map((condition, index) => (
                                    <PatientChip
                                        key={`${patient.id}-c-${index}`}
                                        tone="blue"
                                        className="whitespace-normal break-words"
                                    >
                                        {condition}
                                    </PatientChip>
                                ))}
                            </div>
                        </div>

                        {/* Display allergies using red chips, except "None". */}
                        <div className="flex min-w-0 flex-col items-start gap-2">
                            <span className={LABEL}>Allergies</span>
                              <div className="flex min-w-0 flex-wrap items-start justify-center gap-1">
                                {patient.allergies.map((allergy, index) => (
                                    <PatientChip
                                        key={`${patient.id}-a-${index}`}
                                        tone={allergy === "None" ? "gray" : "red"}
                                        className="whitespace-normal break-words"
                                    >
                                        {allergy}
                                    </PatientChip>
                                ))}
                            </div>
                        </div>
                    </div>
                </article>
            ))
        ) : (
            // Display this message when no patient matches the provided list.
            <div className="rounded-[12px] bg-white px-4 py-10 text-center font-lato text-[15px] text-dim-grey">
                No patients found.
            </div>
        )}
    </div>
);

export default PatientCards;
