
// tabs -> list of { label, match }, activeTab -> label of the selected tab, onChange -> called with the clicked tab's label
// activeClassName -> extra classes for the selected tab only (for example a bigger text size). Empty by default
const ProviderTabs = ({ tabs, activeTab, onChange, activeClassName = "" }) => {
    return (
        // ---- Tabs list: wraps to the next line when there is no space ----
        <div
            role="tablist"
            aria-label="Provider filters"
            className="flex w-full flex-wrap items-center gap-2 768:gap-3 1024:gap-5"
        >
            {tabs?.map((tab) => {
                // True for the selected tab
                const isActive = activeTab === tab?.label;

                return (
                    // ---- Single tab: the selected tab gets the blue background (and activeClassName if the page passes it) ----
                    <button
                        key={tab?.label}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange(tab?.label)}
                        className={`whitespace-nowrap rounded-[14px] border border-bellflower-blue px-3 py-2 font-poppins text-sm font-normal text-black transition-colors 768:p-3.25 768:text-[16px] ${isActive
                                ? `bg-soothing-baby-blue ${activeClassName}`
                                : "bg-white hover:bg-soothing-baby-blue/50"
                            }`}
                    >
                        {tab?.label}
                    </button>
                );
            })}
        </div>
    );
};

export default ProviderTabs;
