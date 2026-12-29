/**
 * Pill
 * ---------------------------------------------------------------------------
 * Small rounded label (queue status, lab category, lab result). The colours and
 * size come from `className`, e.g. "h-[26px] px-3.5 bg-... text-...".
 */
const Pill = ({ className = "", children }) => (
    <span
        className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-lato text-xs ${className}`}
    >
        {children}
    </span>
);

export default Pill;
