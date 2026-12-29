const notificationTypes = {
  rescheduled: { border: "border-carona", title: "text-carona" },
  license: { border: "border-flirt-alert", title: "text-flirt-alert" },
  request: { border: "border-dodger-blue", title: "text-dodger-blue" },
  lobby: { border: "border-cornflower-indigo", title: "text-cornflower-indigo" },
  refill: { border: "border-jade-green", title: "text-jade-green" },
  payment: { border: "border-shamrock-green", title: "text-shamrock-green" },
};
const cardClasses =
  "w-full rounded-[10px] border bg-white px-4 py-3 font-poppins 640:px-6 640:py-4 1536:h-[91px] 1536:py-0 1536:flex 1536:flex-col 1536:justify-center";

const NotificationCard = ({ notification, onClick }) => {
  const style = notificationTypes[notification.type] ?? notificationTypes.request;
  const canOpen = Boolean(notification.to && onClick);

  return (
    <article className={`${cardClasses} ${style.border} ${canOpen ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-biloxi-blue" : ""}`} onClick={canOpen ? onClick : undefined} onKeyDown={(event) => { if (canOpen && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onClick(); } }} tabIndex={canOpen ? 0 : undefined} role={canOpen ? "button" : undefined} aria-label={notification.title}>
      <div className="flex w-full flex-col gap-1 640:flex-row 640:items-center 640:justify-between 640:gap-4">
        <h3
          className={`m-0 w-full text-base font-normal leading-6 640:text-lg 1536:text-xl ${style.title}`}
        >
          {notification.title}
        </h3>

        <span className="shrink-0 whitespace-nowrap text-xs leading-5 text-black 640:text-sm 1536:text-base">
          {notification.time}
        </span>
      </div>

      <p className="m-0 mt-1 break-words text-sm leading-5 text-black 640:text-base 1536:mt-2">
        {notification.message}
      </p>
    </article>
  );
};

export default NotificationCard;
