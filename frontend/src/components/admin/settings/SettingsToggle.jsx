// --------------------------------------------------------- Settings Switch --------------------------------------------------------- //
// Reusable accessible switch for boolean settings.
const SettingsToggle = ({ label, checked, onChange }) => {
    return (
        <div className="flex w-full min-w-0 items-center gap-4 font-lato text-[14px] text-black 1024:text-[16px]">
<button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative h-[20px] w-[39px] shrink-0 cursor-pointer rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cornflower-blue focus-visible:ring-offset-2 ${
                    checked ? "bg-whero-red" : "bg-cornflower-blue"
                }`}
            >
                <span
                    className={`absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out ${
                        checked ? "translate-x-[19px]" : "translate-x-0"
                    }`}
                />
            </button>
            <span className="min-w-0 flex-1">{label}</span>
        </div>
    );
};

export default SettingsToggle;
