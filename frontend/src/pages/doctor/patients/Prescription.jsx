//imports
import eyeIcon from "../../../assets/icons/doctor/iconoir_eye.svg";

import IconButton from "../../../components/doctor/patients/IconButton";
import PatientChip from "../../../components/doctor/patients/PatientChip";
import StatusDot from "../../../components/doctor/patients/StatusDot";
import TabTable from "../../../components/doctor/patients/TabTable";

import { patientPrescriptions } from "../../../data/doctor/PatientData";

// Static prescription table column configuration.
const prescriptionColumns = [
    { key: "date", label: "Date", width: 200 },
    { key: "provider", label: "Provider", width: 300 },
    { key: "medication", label: "Medications", width: 280 },
    { key: "status", label: "Status", width: 250 },
    { key: "refill", label: "Refill Status", width: 270 },
    { key: "actions", label: null, width: 227 },
];

// Maps refill information to its respective chip colour.
const REFILL_TONES = {
    "2 Refills Left": "refillGreen",
    "1 Refill Left": "refillAmber",
    "No Refills": "refillRed",
    "Not Applicable": "refillGray",
};

// Displays the patient's prescription records in a table.
const Prescriptions = ({ rows = patientPrescriptions, onView }) => {

    // Decides how each table cell should be displayed based on its column.
    const renderCell = (prescription, column) => {
        switch (column.key) {

            // Displays the medication name inside a blue chip.
            case "medication":
                return (
                    <PatientChip tone="blue" size="lg">
                        {prescription.medication}
                    </PatientChip>
                );

            // Displays the prescription status using a colored status indicator.
            case "status":
                return <StatusDot status={prescription.status} />;

            // Displays the refill information using its respective chip colour.
            case "refill":
                return (
                    <PatientChip
                        tone={REFILL_TONES[prescription.refill]}
                        size="lg"
                    >
                        {prescription.refill}
                    </PatientChip>
                );

            // Open the selected prescription details.
            case "actions":
                return (
                    <div className="flex flex-row flex-nowrap items-center justify-center gap-3 whitespace-nowrap">
                        <IconButton label="View prescription" onClick={() => onView?.(prescription)} disabled={!onView}>
                            <img src={eyeIcon} alt="" aria-hidden="true" className="h-6 w-6 shrink-0 object-contain" />
                        </IconButton>
                    </div>
                );

            // Displays the normal prescription data for all other columns.
            default:
                return <span>{prescription[column.key]}</span>;
        }
    };

    return (
        // Reuses TabTable to display prescription data in a consistent table layout.
        <TabTable
            caption="Patient prescriptions"
            columns={prescriptionColumns}
            rows={rows}
            rowKey={(prescription) => prescription.id}
            minWidth={760}
            renderCell={renderCell}
        />
    );
};

// Makes the Prescriptions component available for use in other files.
export default Prescriptions;
