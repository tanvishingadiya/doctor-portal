// Fixed colors for each notification type
// The "type" value in the dummy data picks one of these.
const COLORS = {
  appointment: "bg-still-morning border-solar-plexus-chakra",
  message: "bg-moon-white border-azure-blue",
  record: "bg-placebo-fuchsia border-orchid-purple",
  payment: "bg-soft-petals border-island-green",
  system: "bg-placebo-red border-khmer-curry",
};

// One notification card.
// notification: one item from the dummy data (title, message, time, type, unread)
const NotificationCard = ({ notification }) => {
  // Take the values out of the notification object
  const { title, message, time, type, unread } = notification;

  return (
    // Card box
    <div
      className={`mb-[24px] w-full cursor-default rounded-[10px] border px-[12px] py-[12px] font-['Poppins',sans-serif] last:mb-0 sm:mb-[40px] sm:px-[16px] sm:py-[16px] lg:mb-[30px] lg:min-h-[92px] lg:py-[18px] lg:pl-[31px] lg:pr-[18px] ${
        COLORS[type] || COLORS.message
      }`}
    >
      {/* Top row: title on the left, time + red dot on the right */}
      <div className="flex items-start justify-between gap-[12px]">
        {/* Notification title (from dummy data). Text size grows with screen size */}
        <h3 className="min-w-0 text-[14px] font-medium leading-[21px] text-charcoal-slate sm:text-[16px] sm:leading-[24px] lg:text-[18px] lg:leading-[27px]">
          {title}
        </h3>

        {/* Time and red dot stay together on the right side */}
        <div className="flex shrink-0 items-center gap-[10px]">
          {/* Time text (from dummy data), kept on one line */}
          <span className="whitespace-nowrap text-[12px] font-normal leading-[18px] text-black sm:text-[14px] lg:text-[16px] lg:leading-[24px]">
            {time}
          </span>
          {/* Red dot is shown only when "unread" is true in the dummy data */}
          {unread && (
            <span className="h-[10px] w-[10px] shrink-0 rounded-full bg-whero-red" />
          )}
        </div>
      </div>

      {/* Message */}
      <p className="mt-[4px] text-[12px] font-normal leading-[18px] text-dim-grey sm:text-[14px] sm:leading-[22px] lg:text-[16px] lg:leading-[24px]">
        {message}
      </p>
    </div>
  );
};

// Export so the Notification page can use this card
export default NotificationCard;