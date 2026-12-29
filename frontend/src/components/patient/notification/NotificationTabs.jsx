
const TABS = ["All", "Appointments", "Messages", "Records", "Payments", "System"];

// Row of filter tabs shown above the notification cards.

const NotificationTabs = () => {
  return (
    // Tabs wrap onto additional rows on narrow screens instead of scrolling sideways.
    <div
      role="tablist"
      aria-label="Notification categories"
      className="flex w-full min-w-0 flex-wrap items-center gap-[10px] pb-1 sm:gap-[14px] 1800:flex-1 1800:gap-[23px] 1800:pb-0"
    >
      {/* One tab is created for each name in TABS. */}
      {TABS.map((tab, index) => (
        // Single tab
        <div
          key={tab}
          
          // First tab ("All") 
          className={`flex h-[44px] shrink-0 cursor-default items-center justify-center whitespace-nowrap rounded-[14px] border border-bellflower-blue px-[12px] font-Poppins text-[12px] font-normal leading-[24px] text-black sm:h-[52px] sm:px-[14px] sm:text-[14px] 1800:h-[52px] 1800:text-[16px] ${
            index === 0 ? "bg-moon-white" : "bg-white"
          }`}
        >
          {/* Tab name */}
          {tab} 
        </div>
      ))}
    </div>
  );
};

// Export so the Notification page can use these tabs
export default NotificationTabs;