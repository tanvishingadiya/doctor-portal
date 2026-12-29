// Shared on/off switch with text beside it.
// onLabel / offLabel decide which words are shown (default: Yes / No).
const ToggleSwitch = ({
  value,
  onChange,
  onLabel = "Yes",
  offLabel = "No",
  label, // read aloud by screen readers
}) => {
  return (
    <div className="flex items-center gap-2">
      <span className="text-base font-medium text-gray-800 font-poppins">
        {value ? onLabel : offLabel}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={label}
        onClick={() => onChange(!value)}
        className={`relative h-4 w-8 rounded-full transition-colors ${value ? "bg-blue-600" : "bg-blue-300"
          }`}
      >
        <span
          className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${value ? "left-[18px]" : "left-0.5"
            }`}
        />
      </button>
    </div>
  );
};

export default ToggleSwitch;