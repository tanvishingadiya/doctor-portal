// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useNavigate } from "react-router-dom";

// --------------------------------------------------------- Consent Log Card --------------------------------------------------------- //
const ConsentLogCard = ({ record, onView, sizeVariant }) => {
    const navigate = useNavigate();
    const cardHeight = sizeVariant === "expanded" ? "h-[227px]" : "h-[347px]";
    const cardRole = onView ? "button" : "link";

    const openRecord = () => {
        if (onView) {
            onView(record);
            return;
        }

        navigate("/admin/compliance/consent-logs", { state: { selectedRecord: record } });
    };

    const handleCardKeyDown = (event) => {
        if (event.key === "Enter" || (onView && event.key === " ")) {
            event.preventDefault();
            openRecord();
        }
    };

    return (
        <article
            role={cardRole}
            tabIndex={0}
            aria-label={`View consent record for ${record.patient}`}
            onClick={openRecord}
            onKeyDown={handleCardKeyDown}
            className={`relative flex ${cardHeight} w-full min-w-0 max-w-[341px] cursor-pointer flex-col gap-[5px] overflow-hidden rounded-[22px] border border-l-[5px] border-dark-gray bg-white pb-[17px] pl-[39px] pr-[17px] pt-[17px] font-poppins text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-cornflower-blue`}
        >
            {/* Keep the patient's name clear of the View control in the card corner. */}
            <h3 className="break-words pr-[72px] text-[18px] font-medium leading-[26px] 640:text-[24px] 640:leading-8">{record.patient}</h3>
            <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 inline-flex h-[31px] w-fit max-w-[90%] items-center justify-center overflow-hidden whitespace-nowrap text-ellipsis rounded-full bg-graphite px-3 font-poppins text-[15px] font-normal leading-none text-white">
                View
            </span>
            <p className="break-words text-[13px] font-medium leading-5 text-dark-gray 640:text-[18px] 640:leading-6">Provider: {record.provider}</p>
            <p className="break-words text-[13px] font-medium leading-5 text-dark-gray 640:text-[18px] 640:leading-6">Consent: {record.consentType}</p>
            <p className="break-words text-[13px] font-medium leading-5 text-dark-gray 640:text-[18px] 640:leading-6">Status: {record.status}</p>
            <p className="break-words text-[13px] font-medium leading-5 text-dark-gray 640:text-[18px] 640:leading-6">Date: {record.date}</p>
        </article>
    );
};

export default ConsentLogCard;
