const tabs = [
    { id: "history", label: "My Health History" },
    { id: "lifestyle", label: "My Lifestyle" },
    { id: "family", label: "My Family History" },
    { id: "devices", label: "Connected Devices" },
];
const HealthTabs = ({ activeTab, onChange }) => {
    return (
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-white p-2 1024:grid-cols-4">
            {tabs.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onChange(tab.id)}
                        className={`min-h-12 rounded-lg px-3 py-2 font-poppins text-
[clamp(16px,1vw,18px)] transition ${isActive
                                ? "bg-cotton-boll font-medium text-cerulean-blue"
                                : "text-dark-prince hover:bg-gray-50"
                            }`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
};
export default HealthTabs;