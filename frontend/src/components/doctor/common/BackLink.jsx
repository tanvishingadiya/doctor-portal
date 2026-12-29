import { Link } from "react-router-dom";
import backArrowIcon from "../../../assets/icons/doctor/back_arrow.svg";

/**
 * BackLink
 * ---------------------------------------------------------------------------
 * "← Back" link shown at the top right of the Appointments and Virtual Lobby detail pages.
 *
 * Props:
 *  - to : path to go back to
 */
const BackLink = ({ to }) => (
    <div className="flex justify-end">
        <Link
            to={to}
            className="flex min-h-11 cursor-pointer items-center gap-[9px] rounded-md bg-white px-2 py-[5px] font-lato text-lg text-azul no-underline transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue"
        >
            <img src={backArrowIcon} alt="" aria-hidden="true" className="h-6 w-6" />
            Back
        </Link>
    </div>
);

/**
 * MissingPage
 * ---------------------------------------------------------------------------
 * Shown when a consultation or detail page cannot find its subject
 * (e.g. the patient left the queue, or an unknown ID was typed in the URL).
 *
 * Props:
 *  - backTo   : path the "Back" link points to
 *  - children : explanation message shown to the doctor
 */
export const MissingPage = ({ backTo, children }) => (
    <div className="flex flex-col gap-4">
        <BackLink to={backTo} />
        <p className="m-0 rounded-2xl bg-himalayan-white px-4 py-12 text-center font-lato text-base text-dim-grey">
            {children}
        </p>
    </div>
);

export default BackLink;