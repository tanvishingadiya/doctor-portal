import { Link } from "react-router-dom";
const getAppointmentPath = (appointmentId) => `/doctor/appointments/${appointmentId}`;

const REVIEW_CLASSES =
    "flex h-12 w-full shrink-0 items-center justify-center rounded-[14px] bg-azul px-6 font-poppins text-base text-white transition-colors 640:w-auto 768:h-[54px] 768:w-[200px] 1536:h-[62px] 1536:w-[220px]";

// "Review Now" opens the first pending request; the chips open their own request
const PendingRequests = ({ requests, totalRequests }) => {
    const count = totalRequests ?? requests.length;

    return (
        <section
            aria-label="Pending requests"
            className="flex w-full flex-col gap-4 rounded-[14px] border border-bellflower-blue bg-white px-3 py-4 640:gap-6 640:px-4 640:py-5 1536:gap-[38px]"
        >
            <div className="flex w-full flex-col gap-4 640:flex-row 640:items-center 640:justify-between 640:px-2">
                <div className="w-full">
                    <h2 className="m-0 font-poppins text-lg font-medium text-liberty-blue 640:text-xl">
                        Pending Requests
                    </h2>

                    <p className="mt-2 font-lato text-sm text-always-indigo 640:text-base">
                        You have{" "}
                        <span className="text-azul">{count}</span>{" "}
                        {count === 1 ? "request" : "requests"} awaiting review
                    </p>
                </div>

                {count > 0 ? (
                    <Link
                        to={getAppointmentPath(requests[0].id)}
                        className={`${REVIEW_CLASSES} cursor-pointer hover:bg-deep-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue`}
                    >
                        Review Now
                    </Link>
                ) : (
                    <span role="link" aria-disabled="true" className={`${REVIEW_CLASSES} cursor-not-allowed opacity-50`}>
                        Review Now
                    </span>
                )}
            </div>

            {count > 0 && (
                <ul className="m-0 grid w-full list-none grid-cols-1 gap-3 p-0 640:grid-cols-2 640:gap-4 1280:grid-cols-3 1536:grid-cols-4">
                    {requests.map((request) => (
                        <li key={request.id} className="w-full">
                            <Link
                                to={getAppointmentPath(request.id)}
                                className="block w-full cursor-pointer break-words rounded-lg bg-ghost-blue px-3 py-3 text-left font-lato text-sm font-medium text-hermes transition-colors hover:bg-hoarfrost focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue 640:text-base"
                            >
                                {request.patientName} • {request.slot}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
};

export default PendingRequests;
