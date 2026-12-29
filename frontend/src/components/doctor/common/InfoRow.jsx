/**
 * InfoCard + InfoRow
 * ---------------------------------------------------------------------------
 * The white card with labelled rows ("label on top, content below, divider")
 * used for patient and appointment details.
 *
 * InfoRow props:
 *  - label     : small grey label
 *  - spacious  : the roomier Virtual Lobby look (2px divider inset 10px, bigger gap)
 *  - text      : wraps plain-text content in the standard 16px black text style
 *  - children  : the content
 */
export const InfoCard = ({ className = "", children }) => (
    <div className={`rounded-[14px] bg-white px-2.5 pb-5 pt-2.5 ${className}`}>{children}</div>
);

const InfoRow = ({ label, spacious = false, text = false, children }) => (
    <div
        className={`flex flex-col gap-3 border-bellflower-blue px-3 py-[15px] last:border-b-0 640:px-5 ${
            spacious ? "mx-2.5 border-b-2 640:gap-8" : "border-b 640:gap-[18px]"
        }`}
    >
        <span
            className={`font-lato text-base font-medium text-dim-grey 640:text-lg ${spacious ? "leading-[22px]" : ""}`}
        >
            {label}
        </span>
        {text ? <div className="break-words font-lato text-base text-black">{children}</div> : children}
    </div>
);

export default InfoRow;
