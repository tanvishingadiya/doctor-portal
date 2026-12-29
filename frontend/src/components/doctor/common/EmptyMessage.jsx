/**
 * EmptyMessage
 * ---------------------------------------------------------------------------
 * Centered "nothing here" text (no results, nobody waiting, page not found).
 * Add a background / radius through `className` when it sits on a coloured area.
 */
const EmptyMessage = ({ className = "", children }) => (
    <p className={`m-0 px-4 py-12 text-center font-lato text-base text-dim-grey ${className}`}>{children}</p>
);

export default EmptyMessage;
