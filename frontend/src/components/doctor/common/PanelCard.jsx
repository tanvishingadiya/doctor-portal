import { Link } from "react-router-dom";

/**
 * PanelCard
 * ---------------------------------------------------------------------------
 * The light-blue rounded panel used all over the doctor portal: an optional
 * heading (+ action button) and the content below it.
 *
 * Props:
 *  - title / titleTo   : heading text (and an optional link target for it)
 *  - action            : node shown at the right of the heading (e.g. a button)
 *  - headingId         : id of the heading (the panel is labelled by it)
 *  - headingClassName  : replaces the default heading look
 *  - variant           : "roomy"   -> p-4 / 640:p-6, heading 20px above content (Prescriptions)
 *                        "compact" -> px-2.5 / py-4 / 640:py-5 (Lobby, Appointments)
 *                        "plain"   -> no layout classes, `className` supplies them
 *  - className         : extra classes (never repeat what the variant already sets)
 *  - ...rest           : other props of the <section> (e.g. aria-label)
 */
const VARIANTS = {
    roomy: "p-4 640:p-6",
    compact: "flex flex-col gap-4 px-2.5 py-4 640:gap-5 640:py-5",
    plain: "",
};

// Space under the heading row (the compact variant spaces it with its flex gap)
const HEADER_SPACING = { roomy: "mb-5", compact: "", plain: "" };

export const PANEL_HEADING = "m-0 font-poppins text-lg font-medium text-black";
// Roomier heading of the Appointments request panels
export const PANEL_HEADING_PADDED = "m-0 px-1 py-2 font-poppins text-lg font-medium text-black 640:py-[15px] 640:text-xl";

const PanelCard = ({
    title,
    titleTo,
    action,
    headingId,
    headingClassName = PANEL_HEADING,
    variant = "roomy",
    className = "",
    children,
    ...rest
}) => (
    <section
        aria-labelledby={title ? headingId : undefined}
        className={`w-full rounded-2xl bg-himalayan-white ${VARIANTS[variant]} ${className}`}
        {...rest}
    >
        {(title || action) && (
            <div className={`flex flex-wrap items-center justify-between gap-3 ${HEADER_SPACING[variant]}`}>
                {title && (
                    <h2 id={headingId} className={headingClassName}>
                        {titleTo ? (
                            <Link to={titleTo} className="cursor-pointer transition-colors hover:text-biloxi-blue hover:underline">
                                {title}
                            </Link>
                        ) : (
                            title
                        )}
                    </h2>
                )}
                {action}
            </div>
        )}
        {children}
    </section>
);

export default PanelCard;
