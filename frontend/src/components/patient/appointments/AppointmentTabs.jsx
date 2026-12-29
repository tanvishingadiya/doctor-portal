/* Appointment tabs */

const AppointmentTabs = ({
  tabs,
  activeTab,
  onChange,
  columns = "grid-cols-3",
  rounded = "rounded-full",
}) => (
  <div role="tablist" className={`grid ${columns}`}>
    {tabs.map((tab) => {
      const isActive = activeTab === tab.id;

      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={isActive}
          onClick={() => onChange(tab.id)}
          className={`flex min-w-0 items-center justify-center px-3 py-3 font-poppins text-[16px] leading-6 transition-colors sm:text-[18px] sm:leading-[27px] ${rounded} ${
            isActive
              ? "bg-chrome-white-e8f2fa font-medium text-cotton-blue"
              : "bg-transparent font-normal text-gray-navy hover:bg-snow-gray hover:text-biloxi-blue"
          }`}
        >
          {tab.label}
        </button>
      );
    })}
  </div>
);

export default AppointmentTabs;