
// give each status its matching color.
const DOT_COLORS = {
    Completed: "bg-green-teal",
    Cancelled: "bg-whero-red",
    "In Progress": "bg-royal-blue",
    Active: "bg-royal-blue",
    "No-show": "bg-cool-gray",
};

// Reusable component that displays a coloured dot and its status text.
const StatusDot = ({ status }) => (
    <span className="inline-flex items-center gap-3 whitespace-nowrap">
        {/* Decorative dot, the status text already communicates the information. */}
        <span
            aria-hidden="true"
            className={`h-3.5 w-3.5 shrink-0 rounded-full ${DOT_COLORS[status] ?? "bg-cool-gray"}`}
        />

        {/* Display the actual status. */}
        <span>{status}</span>
    </span>
);

export default StatusDot;
