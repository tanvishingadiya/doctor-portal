const notificationTabs = ["All", "Appointments", "Lobby", "Prescriptions", "Payments", "Alerts"];

const NotificationTabs = ({ activeTab, onChange }) => {
  return (
    <div
      role="tablist"
      aria-label="Notification categories"
      className="-mx-3 flex w-full flex-nowrap items-center gap-2 overflow-x-auto px-3 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] 640:-mx-5 640:gap-3 640:px-5 1800:mx-0 1800:gap-6 1800:overflow-visible 1800:px-0 1800:pb-0 [&::-webkit-scrollbar]:hidden"
    >
      {notificationTabs.map((tab) => {
        const isActive = activeTab === tab;

        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab)}
            className={`flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-[14px] border border-bellflower-blue px-3 font-poppins text-xs whitespace-nowrap font-normal text-black transition-colors 640:h-[51px] 640:px-[18px] 640:text-sm 1536:text-base ${
              isActive ? "bg-soothing-baby-blue" : "bg-white hover:bg-child-of-light"
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
};

export default NotificationTabs;
