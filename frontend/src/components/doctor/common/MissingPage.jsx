import BackLink from "./BackLink";

/**
 * MissingPage
 * ---------------------------------------------------------------------------
 * Friendly message for a detail page whose URL points to nothing (an unknown
 * appointment, or a patient who already left the waiting queue).
 *
 * Props:
 *  - backTo   : path of the "Back" link
 *  - children : the message
 */
const MissingPage = ({ backTo, children }) => (
    <div className="flex flex-col gap-4">
        <BackLink to={backTo} />
        <p className="m-0 rounded-2xl bg-himalayan-white px-4 py-12 text-center font-lato text-base text-dim-grey">
            {children}
        </p>
    </div>
);

export default MissingPage;
