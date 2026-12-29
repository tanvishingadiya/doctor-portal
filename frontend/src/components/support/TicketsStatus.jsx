// -------------------------------------------------------- All Status Colors -----------------------------------------------//
// Dot color for each status (also used in the filter bar)
export const dotColors = {
  "open": "bg-azul",
  "in progress": "bg-retro-vibe",
  "resolved": "bg-liberty-green",
  "closed": "bg-red",
};

// -------------------------------------------------------- Component ----------------------------------------------------//
// variant is "table" by default, or "details" for the details page
const TicketStatus = ({ status, variant = "table" }) => {
  // Details page shows only text
  if (variant === "details") {
    return (
      <div className="font-lato font-semibold text-lg sm:text-xl text-byzantine-night-blue">
        Status : {status}
      </div>
    );
  }

  // Table shows a colored dot with the status (gray if status is unknown)
  const dotColor = dotColors[status.toLowerCase()] || "bg-medium-gray";

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {/* ----------------------------------------------- Status Dot & Text ----------------------------------------------- */}
      <span className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full shrink-0 ${dotColor}`} />
      <span className="font-lato text-sm sm:text-base text-dim-grey whitespace-nowrap">{status}</span>
    </div>
  );
};

export default TicketStatus;