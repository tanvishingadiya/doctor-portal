
// -------------------------------------------------------- Notification Card ----------------------------------------------------//

// One item of the notification history. Its colours come from its audience (All Users, Providers, Patients, Specific Region)
const NotificationCard = ({ notification, audienceOptions }) => {
    // The title, time, message, audience and the red dot flag of this notification
    const { title, time, message, audience, unread } = notification ?? {};

    // Finds the card colours, the pill colour and the pill text of this audience
    const audienceStyle = audienceOptions?.find(({ value }) => value === audience);

    return (
        <li className={`${audienceStyle?.card} flex w-full flex-col gap-1 rounded-[10px] border p-4`}>
            {/* ----------------------------------------------- Title + Time + Red Dot ----------------------------------------------- */}

            <div className="flex w-full items-center gap-2">
                <div className="flex flex-1 items-center justify-between gap-2">
                    <h3 className="font-poppins text-base font-medium text-charcoal-slate 768:text-lg 768:leading-[27px]">
                        {title}
                    </h3>
                    <span className="font-poppins text-sm text-black 768:text-base 768:leading-6">{time}</span>
                </div>

                {/* Red dot: only for a new notification that is not read yet. Its size is in em (0.625em of 16px = 10px) */}
                {unread && <span className="size-[0.625em] shrink-0 rounded-full bg-whero-red" aria-label="Unread" />}
            </div>

            {/* ----------------------------------------------- Message ----------------------------------------------- */}

            <p className="font-poppins text-sm text-dim-grey 768:text-base 768:leading-6">{message}</p>

            {/* ----------------------------------------------- Audience Pill ----------------------------------------------- */}

            {/* self-start makes the pill only as wide as its text */}
            <span className={`${audienceStyle?.pill} self-start rounded-full px-2.5 py-0.5 font-poppins text-base text-white 768:text-lg 768:leading-[27px]`}>
                {audienceStyle?.label}
            </span>
        </li>
    );
};

export default NotificationCard;
