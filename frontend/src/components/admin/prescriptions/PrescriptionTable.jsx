// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import PrescriptionActions from "./PrescriptionActions";

// -------------------------------------------------------- Constants ---------------------------------------------------- //

// Column definitions: each key maps to a prescription field and fixes its column width
const columns = [
    { key: "rx", label: "Prescription ID", w: "w-[350px]" },
    { key: "patient", label: "Patient", w: "w-[336px]" },
    { key: "provider", label: "Provider", w: "w-[350px]" },
    { key: "issued", label: "Date Issued", w: "w-[250px]" },
    { key: "medication", label: "Medication", w: "w-[261px]" },
    { key: "status", label: "Status", w: "w-[250px]" },
    { key: "flagSummary", label: "Flags", w: "w-[250px]" },
];

// -------------------------------------------------------- Main Component ---------------------------------------------------- //

const PrescriptionTable = ({ rows = [], onView, onFlag }) => {
    return (
        // Horizontal scroll wrapper so all 8 fixed-width columns stay aligned on smaller screens
        <div className="w-full overflow-x-auto rounded-[13px] bg-white">
            <div className="flex min-w-[2336px] flex-col gap-[10px] py-[10px]">
                {/* ----------------------------------------------- Table Header ----------------------------------------------- */}
                <div className="flex h-[68px] items-center border-b border-child-of-light px-[14px]">
                    {columns.map((c) => (
                        <div
                            key={c.key}
                            className={`${c.w} shrink-0 px-6 font-poppins text-[18px] font-medium text-liberty-blue`}
                        >
                            {c.label}
                        </div>
                    ))}
                    <div className="w-[250px] shrink-0 px-6 font-poppins text-[18px] font-medium text-liberty-blue">
                        Actions
                    </div>
                </div>

                {/* ----------------------------------------------- Table Rows ----------------------------------------------- */}
                {rows?.map((p) => (
                    <div
                        key={p?.id}
                        className="flex h-[80px] items-center border-b border-child-of-light px-[14px] py-2 last:border-b-0"
                    >
                        {/* Renders each data cell using the column width and key */}
                        {columns.map((c) => (
                            <div
                                key={c.key}
                                className={`${c.w} shrink-0 px-6 py-6 font-lato text-[16px] text-dim-grey`}
                            >
                                {p?.[c.key]}
                            </div>
                        ))}
                        {/* Row action icons (view and flag) */}
                        <div className="w-[250px] shrink-0 px-6">
                            <PrescriptionActions prescription={p} onView={onView} onFlag={onFlag} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// -------------------------------------------------------- Export ---------------------------------------------------- //
export default PrescriptionTable;