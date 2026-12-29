import { Link } from "react-router-dom";

import prescriptionIcon from "../../../assets/icons/doctor/session_action_prescription.svg";
import labIcon from "../../../assets/icons/doctor/session_action_lab.svg";
import emrIcon from "../../../assets/icons/doctor/session_action_emr.svg";
import uploadIcon from "../../../assets/icons/doctor/session_action_upload.svg";

import { getOrderLabTestPath, getWorkspacePath } from "../prescriptions/Breadcrumb";
import { getProfileLink } from "../../../utils/doctor/usePatientNavigation";

// Same grey label as the Notes tab
const LABEL_CLASSES =
    "font-poppins text-base font-medium leading-6 text-santas-grey 640:text-lg 640:leading-[27px]";

const ROW_CLASSES =
    "flex h-12 w-full cursor-pointer items-center gap-3 rounded-lg border border-platinum-steel bg-wash-me px-4 text-left font-poppins text-sm text-sambucus transition-colors hover:bg-child-of-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul 640:h-[55px] 640:text-base";

// "Conditions: A, B" - or a short note when the list is empty
const listText = (items) => (items?.length ? items.join(", ") : "None reported");

const ActionsPanel = ({ patient }) => {
    const actions = [
        {
            key: "prescription",
            label: "Create Prescription",
            icon: prescriptionIcon,
            to: getWorkspacePath(patient.patientId),
            state: { appointmentId: patient.appointmentId },
        },
        {
            key: "lab",
            label: "Order Lab Tests",
            icon: labIcon,
            to: getOrderLabTestPath(patient.patientId),
            state: { appointmentId: patient.appointmentId },
        },
        {
            key: "emr",
            label: "View Patient EMR",
            icon: emrIcon,
            ...getProfileLink(patient),
        },
        {
            key: "upload",
            label: "Upload Document",
            icon: uploadIcon,
        },
    ];

    return (
        <div role="tabpanel" aria-label="Actions" className="flex flex-col gap-4 640:gap-5">
            <div className="rounded-2xl bg-white px-2.5 py-5 640:py-7">
                    <ul className="m-0 flex list-none flex-col p-0">
                        {actions.map(({ key, label, icon, to, state }) => (
                            <li
                                key={key}
                                className="border-b border-lilac-murmur py-[11px] first:pt-0 last:border-b-0 last:pb-0"
                            >
                                {to ? (
                                    <Link to={to} state={state} className={ROW_CLASSES}>
                                        <img src={icon} alt="" aria-hidden="true" className="h-4 w-4 shrink-0" />
                                        {label}
                                    </Link>
                                ) : (
                                    <button type="button" className={ROW_CLASSES}>
                                        <img src={icon} alt="" aria-hidden="true" className="h-4 w-4 shrink-0" />
                                        {label}
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
            </div>

            <section aria-labelledby="medical-information-heading" className="rounded-2xl bg-white px-2.5 pb-5 pt-4 640:pb-6">
                <h3 id="medical-information-heading" className={`m-0 mb-2 ${LABEL_CLASSES}`}>
                    Medical Information
                </h3>

                <div className="flex flex-col gap-2 rounded-lg border border-lilac-murmur bg-wash-me px-4 py-3 font-poppins text-sm text-sambucus 640:text-base">
                    <p className="m-0 break-words">Conditions: {listText(patient.conditions)}</p>
                    <p className="m-0 break-words">Medications: {listText(patient.medications)}</p>
                </div>
            </section>
        </div>
    );
};

export default ActionsPanel;
