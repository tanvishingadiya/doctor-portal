// Maps each invoice status to its corresponding indicator colour.
const DOT = {
    Paid: "bg-liberty-green",
    Pending: "bg-retro-vibe",
    Refunded: "bg-biloxi-blue",
    Failed: "bg-whero-red",
};

// Reusable component for displaying invoice payment status.
const InvoiceStatus = ({ status, dotSize = "h-5 w-5" }) => (
    <span className="inline-flex items-center gap-3 whitespace-nowrap">

        {/* Coloured circular indicator based on the invoice status. */}
        <span
            aria-hidden="true"
            className={`shrink-0 rounded-full ${dotSize} ${DOT[status] ?? "bg-cool-gray"}`}
        />

        {/* Displays the actual status text. */}
        <span>{status}</span>
    </span>
);

export default InvoiceStatus;