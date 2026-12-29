
//Overview / Appointments / Prescriptions / Reports / Contact Information tabs are displayed.
const PatientTabs = ({ tabs, active, onChange }) => (
    <nav
        aria-label="Patient information tabs"
        className="flex w-full min-w-0 gap-2 overflow-x-auto bg-white px-0 py-3 xl:grid xl:grid-cols-5 xl:gap-0 xl:overflow-visible xl:px-5"
    >
        {/* Create a button for every tab passed through the tabs prop. */}
        {tabs.map(([value, label]) => {
            // Check whether this tab is currently selected.
            const isActive = active === value;

            return (
                <button
                    key={value}
                    type="button"
                    // Notify the component when a tab is selected.
                    onClick={() => onChange(value)}
                    // Identify the currently active tab for accessibility.
                    aria-current={isActive ? "page" : undefined}
                    className={`flex h-[51px] min-w-max flex-1 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-3 font-poppins text-base transition-colors xl:min-w-0 2xl:text-[18px] ${
                        isActive
                            ? "bg-chrome-white-e8f2fa font-medium text-cotton-blue"
                            : "text-gray-navy hover:bg-white-solid"
                    }`}
                >
                    {label}
                </button>
            );
        })}
    </nav>
);

export default PatientTabs;
