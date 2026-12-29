import warningIcon from "../../../assets/icons/admin/warning_circle.svg";

const RestrictionNotice = ({ message, className = "", compact = false }) => {
    return (
        <aside
            className={`${compact ? "rounded-[7px] border-l-[3px] border-red-mull px-3 py-[9px]" : "rounded-[14px] border-l-[3px] border-red-mull px-4 py-5 sm:px-[17px]"} bg-pink-lemonade ${className}`}
        >
            <div className={`flex min-w-0 items-center ${compact ? "gap-3" : "gap-4 sm:gap-8"}`}>
                <img src={warningIcon} alt="" className={`shrink-0 ${compact ? "h-3 w-3" : "h-8 w-8"}`} />
                <p className={`min-w-0 break-words font-poppins font-medium text-jack-and-coke ${compact ? "text-[11px]" : "text-[18px] sm:text-[20px]"}`}>Restriction Notice</p>
            </div>
            <p className={`min-w-0 break-words font-lato text-red-lust ${compact ? "ml-6 mt-[6px] text-[9px] leading-[13px]" : "mt-4 text-[16px] leading-6 sm:ml-16 sm:text-[18px]"}`}>{message}</p>
        </aside>
    );
}

export default RestrictionNotice
