// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { Link } from "react-router-dom";

// --------------------------------------------------------- Audit Log Card --------------------------------------------------------- //
const AuditLogCard = ({ record, onView, onVerify, sizeVariant }) => {
// Derive the border and verification action from the record's current status.
    const isVerified = record.status === "Verified";
    const canVerify = record.status === "Uploaded" && onVerify;

    return (
        <article
            className={`relative h-auto min-h-[136px] w-full min-w-0 rounded-[22px] border border-l-[5px] 640:min-h-[156px] ${isVerified ? "border-poetic-green" : "border-cornflower-blue"
                } bg-white px-4 py-3 text-left font-poppins text-[10px] leading-[15px] text-black 640:pl-6 640:pr-[17px] 640:pt-[17px] 640:pb-[17px] 1024:pl-[39px] ${sizeVariant === "compliance"
                    ? "1920:h-[156px] 1920:min-h-0 1920:w-[341px]"
                    : ""
                }`}
        >
            {/* Open record details in place or navigate with the record selected. */}
            {onView ? (
                <button
                    type="button"
                    onClick={() => onView(record)}
                    aria-label={`View audit log details for ${record.provider}, ${record.status}`}
                    className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-cornflower-blue"
                >
                    <h3 className="break-words pr-[100px] text-[18px] font-medium leading-[26px] 640:text-[24px] 640:leading-8">{record.provider}</h3>
                    <p className="break-words text-[13px] leading-5 text-dark-gray 640:text-[18px] 640:leading-6">License ID: {record.licenseNumber}</p>
                    <p className="break-words text-[13px] leading-5 text-dark-gray 640:text-[18px] 640:leading-6">Time: {record.timestamp ?? record.date}</p>
                </button>
            ) : (
                <Link
                    to="/admin/compliance/audit-logs"
                    state={{ selectedRecord: record }}
                    aria-label={`View audit log details for ${record.provider}, ${record.status}`}
                    className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-cornflower-blue"
                >
                    <h3 className="break-words pr-[100px] text-[18px] font-medium leading-[26px] 640:text-[24px] 640:leading-8">{record.provider}</h3>
                    <p className="break-words text-[13px] leading-5 text-dark-gray 640:text-[18px] 640:leading-6">License ID: {record.licenseNumber}</p>
                    <p className="break-words text-[13px] leading-5 text-dark-gray 640:text-[18px] 640:leading-6">Time: {record.timestamp ?? record.date}</p>
                </Link>
            )}
            {/* Keep verification as an action button and show a status badge otherwise. */}
            {canVerify ? (
                <button
                    type="button"
                    onClick={() => onVerify(record)}
                    aria-label={`Verify license for ${record.provider}`}
                    className="absolute right-2 top-2 inline-flex h-[31px] w-fit max-w-[90%] min-w-0 items-center justify-center overflow-hidden whitespace-nowrap text-ellipsis rounded-full bg-cornflower-blue px-2 font-poppins text-[15px] font-normal leading-none text-white transition-opacity hover:opacity-80"
                >
                    {record.status}
                </button>
            ) : (
                <span
                        className={`absolute right-2 top-2 inline-flex h-[31px] w-fit max-w-[90%] min-w-0 items-center justify-center overflow-hidden whitespace-nowrap text-ellipsis rounded-full ${isVerified ? "bg-poetic-green" : "bg-cornflower-blue"
                            } px-2 font-poppins text-[15px] font-normal leading-none text-white`}
                >
                    {record.status}
                </span>
            )}
        </article>
    );
};

export default AuditLogCard;