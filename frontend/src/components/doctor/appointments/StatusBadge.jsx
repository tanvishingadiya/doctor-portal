export const APPOINTMENT_STATUS = {
    pending: { label: "Pending", dotClass: "bg-retro-vibe" },
    confirmed: { label: "Confirmed", dotClass: "bg-liberty-green" },
    waiting: { label: "Waiting", dotClass: "bg-[#EA580C]" },
    "in-progress": { label: "In Progress", dotClass: "bg-azul" },
    completed: { label: "Completed", dotClass: "bg-green-teal" },
    cancelled: { label: "Cancelled", dotClass: "bg-whero-red" },
    "no-show": { label: "No-show", dotClass: "bg-cool-gray" },
};
const StatusBadge = ({ status }) => {
    const config = APPOINTMENT_STATUS[status];

    // Unknown status -> render nothing instead of crashing the table
    if (!config) return null;

    return (
        <span className="inline-flex items-center gap-3">
            <span
                className={`h-4 w-4 shrink-0 rounded-full ${config.dotClass}`}
                aria-hidden="true"
            />
            <span className="font-lato text-base leading-none text-dim-grey">
                {config.label}
            </span>
        </span>
    );
};

export default StatusBadge;
