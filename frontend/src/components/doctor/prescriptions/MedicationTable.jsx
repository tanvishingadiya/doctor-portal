const SUMMARY_COLUMNS = [
    { key: "name", label: "Medication" },
    { key: "dosage", label: "Dosage" },
    { key: "frequency", label: "Frequency" },
];

const FULL_COLUMNS = [
    ...SUMMARY_COLUMNS,
    { key: "duration", label: "Duration" },
    { key: "route", label: "Route" },
    { key: "instructions", label: "Instructions" },
];


const MedicationTable = ({ medications, variant = "full" }) => {
    const columns = variant === "summary" ? SUMMARY_COLUMNS : FULL_COLUMNS;
    const scrollClass = variant === "summary" ? "max-h-[220px] overflow-y-auto" : "";

    return (
        <div className="w-full rounded-[14px] bg-white">
            <div className={`w-full overflow-x-auto ${scrollClass}`}>
                <table className={`w-full table-auto border-collapse ${variant === "summary" ? "min-w-[420px]" : "min-w-[760px]"}`}>
                    <thead>
                        <tr className="h-[56px] border-b border-child-of-light">
                            {columns.map((column) => (
                                <th key={column.key} className="whitespace-nowrap px-5 text-left font-poppins text-base font-medium text-black">
                                    {column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {medications.length > 0 ? (
                            medications.map((medication) => (
                                <tr key={medication.id} className="h-[62px] border-b border-child-of-light last:border-b-0">
                                    {columns.map((column) => (
                                        <td key={column.key} className="whitespace-nowrap px-5 font-lato text-sm text-dim-grey">
                                            {medication[column.key] ?? "-"}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length} className="px-5 py-10 text-center font-lato text-sm text-dim-grey">
                                    No medications added yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MedicationTable;
