import { Link } from "react-router-dom";
import userIcon from "../../../assets/icons/doctor/request_user.svg";
import chatIcon from "../../../assets/icons/doctor/request_chat.svg";
import acceptIcon from "../../../assets/icons/doctor/request_accept.svg";
import rejectIcon from "../../../assets/icons/doctor/request_reject.svg";
/* Appointment request actions */
// Shared look of the four buttons (12px Lato text, 4px radius, full width on phones)
const BUTTON_BASE =
    "flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[4px] px-4 py-3 font-lato text-xs transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue disabled:cursor-not-allowed disabled:opacity-50 640:w-auto 640:px-7";

// A group of buttons: 1 column on small phones, 2 columns on larger phones, a row from sm up
const GROUP_CLASSES = "grid grid-cols-1 gap-3 420:grid-cols-2 640:flex 640:flex-wrap 640:items-center 640:gap-4";

const RequestActions = ({ canDecide, canRequestInfo = canDecide, profileLink, onRequestInfo, onAccept, onReject }) => (
    <div className="flex flex-col gap-3 640:flex-row 640:flex-wrap 640:items-center 640:justify-between 640:gap-4">
        <div className={GROUP_CLASSES}>
            <Link {...profileLink} className={`${BUTTON_BASE} bg-white text-azul`}>
                <img src={userIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px]" />
                View Full Profile
            </Link>
            <button
                type="button"
                onClick={onRequestInfo}
                disabled={!canRequestInfo}
                className={`${BUTTON_BASE} border border-fly-a-kite bg-white text-liberty-blue`}
            >
                <img src={chatIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px]" />
                Request Info
            </button>
        </div>

        <div className={GROUP_CLASSES}>
            <button
                type="button"
                onClick={onAccept}
                disabled={!canDecide}
                className={`${BUTTON_BASE} bg-azul text-white`}
            >
                <img src={acceptIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px]" />
                ACCEPT
            </button>
            <button
                type="button"
                onClick={onReject}
                disabled={!canDecide}
                className={`${BUTTON_BASE} bg-glowing-brake-disc text-white`}
            >
                <img src={rejectIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px]" />
                REJECT
            </button>
        </div>
    </div>
);

export default RequestActions;
