// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useNavigate } from "react-router-dom";

// --------------------------------------------------------- License Expiry Card --------------------------------------------------------- //
const ExpiryCard = ({
    record,
    featured = false,
    detailed = false,
    onView,
    onSuspend,
    sizeVariant,
}) => {
    const navigate = useNavigate();
    // Select the status accent and card sizing for overview and detail-list contexts.
    const isSuspendAction = record.action === "Suspend" || record.action === "Suspended";
    const borderColor = isSuspendAction
        ? "border-haemoglobin-red"
        : "border-cornflower-blue";
    const cardSize = detailed
        ? "h-auto min-h-[200px] w-full max-w-[341px] gap-[5px] font-poppins"
        : `w-full font-lato ${featured ? "h-auto min-h-[260px] gap-[5px] 640:min-h-[347px]" : "h-auto min-h-[144px] 640:min-h-[156px]"}`;
    const actionColor = isSuspendAction
        ? "bg-haemoglobin-red"
        : "bg-cornflower-blue";
    const canSuspend = record.action === "Suspend" && onSuspend;
    const cardRole = canSuspend || onView ? "button" : "link";
    const openExpiryRecord = () => {
        if (canSuspend) {
            onSuspend(record);
        } else if (onView) {
            onView(record);
        } else {
            navigate("/admin/compliance/expiry-tracking", { state: { selectedRecord: record } });
        }
    };
    const handleCardKeyDown = (event) => {
        if (event.key === "Enter" || ((canSuspend || onView) && event.key === " ")) {
            event.preventDefault();
            openExpiryRecord();
        }
    };
    const badge = (
        <span
            className={`pointer-events-none absolute right-2 top-2 inline-flex h-[31px] w-fit max-w-[90%] items-center justify-center overflow-hidden whitespace-nowrap text-ellipsis rounded-full ${actionColor} px-3 font-poppins text-[15px] font-normal leading-none text-white`}
        >
            {record.action}
        </span>
    );

    return (
        <article
            role={cardRole}
            tabIndex={0}
            aria-label={`${canSuspend ? "Suspend" : "Open"} license expiry details for ${record.provider}`}
            onClick={openExpiryRecord}
            onKeyDown={handleCardKeyDown}
            className={`relative flex min-w-0 cursor-pointer flex-col rounded-[22px] border border-l-[5px] ${borderColor} bg-white px-4 py-3 text-[10px] leading-[15px] text-black 640:pl-6 640:pr-[17px] 640:pt-[17px] 640:pb-[17px] 1024:pl-[39px] ${cardSize} ${sizeVariant === "compliance"
                    ? "1920:h-[220px] 1920:min-h-0 1920:w-[341px]"
                    : ""
                } focus-visible:outline focus-visible:outline-2 focus-visible:outline-cornflower-blue`}
        >
            {/* Display provider and license status with the action available for this record. */}
            <h3 className="break-words pr-[100px] text-[18px] font-semibold leading-[26px] 640:text-[24px] 640:leading-8">{record.provider}</h3>
            {badge}
            <p className="break-words text-[13px] leading-5 text-dark-gray 640:text-[18px] 640:leading-6">License ID: {record.licenseNumber}</p>
            <p className="break-words text-[13px] leading-5 text-dark-gray 640:text-[18px] 640:leading-6">Status: {record.status}</p>
            {(featured || detailed) && (
                <>
                    <p className="break-words text-[13px] leading-5 text-dark-gray 640:text-[18px] 640:leading-6">Expiry Date: {record.expiryDate}</p>
                    <p className="break-words text-[13px] leading-5 text-dark-gray 640:text-[18px] 640:leading-6">Submitted On: {record.issueDate}</p>
                </>
            )}
        </article>
    );
};

export default ExpiryCard;
