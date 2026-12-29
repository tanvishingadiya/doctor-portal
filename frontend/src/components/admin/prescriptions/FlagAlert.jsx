// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import flagAlertIcon from "../../../assets/icons/admin/flag_alert.svg";

// -------------------------------------------------------- Component ---------------------------------------------------- //

// Renders a single yellow warning banner inside the Flags section
const FlagAlert = ({ text }) => {
    return (
        // Alert card with a warm yellow background, left accent border, warning icon, and message text
        <div className="flex items-center gap-4 rounded-[14px] border-l-[3px] border-[#F4D88A] bg-[#FEFAE8] px-4 py-5 sm:gap-8 sm:px-5">
            <img src={flagAlertIcon} alt="" className="h-7 w-7 shrink-0" />
            <p className="font-poppins text-[15px] font-medium text-[#92400E] sm:text-[16px]">{text}</p>
        </div>
    );
};

export default FlagAlert;