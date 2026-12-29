// -------------------------------------------------------- All imports ----------------------------------------------------//
import PatientActions from "./PatientActions";

// ---- Table columns: the headings are fixed, so they stay here and not in the dummy data ----
const patientColumns = [
    { label: "Patient Name", width: "w-[22%]" },
    { label: "Registration Date", width: "w-[18%]" },
    { label: "Active Status", width: "w-[16%]" },
    { label: "Total Visits", width: "w-[14%]" },
    { label: "Last Activity", width: "w-[16%]" },
    { label: "Actions", width: "w-[14%]" },
];

// ---- Status text colour: green for Active, red for Suspended ----
const statusColor = {
    Active: "text-welsh-onion",
    Suspended: "text-whero-red",
};

const td = "whitespace-nowrap px-6 py-5 font-lato text-[16px] text-dim-grey";

const PatientTable = ({ patients = [], onEdit, onSuspend }) => {
    return (
        // The white box scrolls sideways, the table inside has a minimum width so it never gets squeezed
        <div className="w-full overflow-x-auto rounded-[13px] bg-white">
            <div className="min-w-[900px]">
                <table className="w-full table-fixed border-collapse">
                    {/* ----------------------------------------------- Table Heading ----------------------------------------------- */}

                    <thead>
                        <tr className="border-b border-child-of-light">
                            {patientColumns?.map((column) => (
                                <th
                                    key={column?.label}
                                    className={`whitespace-nowrap px-6 py-5 text-left font-poppins text-[18px] font-medium text-textDark ${column?.width}`}
                                >
                                    {column?.label}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    {/* ----------------------------------------------- Table Rows ----------------------------------------------- */}

                    <tbody>
                        {patients?.map((patient) => (
                            <tr key={patient?.id} className="border-b border-child-of-light transition-colors hover:bg-wash-me/40 last:border-0">
                                <td className={td}>{patient?.name}</td>
                                <td className={td}>{patient?.registered}</td>
                                <td className={`${td} font-medium ${statusColor?.[patient?.status] ?? "text-dim-grey"}`}>
                                    • {patient?.status}
                                </td>
                                <td className={td}>{patient?.visits}</td>
                                <td className={td}>{patient?.lastActivity}</td>
                                <td className="px-6 py-3">
                                    <PatientActions patient={patient} onEdit={onEdit} onSuspend={onSuspend} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PatientTable;