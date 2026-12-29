// One permission line: label on the left, No / Yes radio pair on the right.
// Selected No = red, selected Yes = green (colors come from app.css).

const RadioDot = ({ checked, tone }) => {
    const toneClasses = tone === "yes" ? "border-poetic-green bg-poetic-green" : "border-red-lust bg-red-lust";

    return (
        <span
            aria-hidden="true"
            className={`peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-biloxi-blue flex size-6 shrink-0 items-center justify-center rounded-full border-2 p-0.5 transition-colors 768:size-8 768:p-1 ${
                checked ? `${toneClasses} bg-clip-content` : "border-black bg-white"
            }`}
        />
    );
};

const Option = ({ label, tone, name, checked, onChange }) => (
    <label className="flex cursor-pointer items-center gap-2 font-lato text-base font-medium text-black 768:gap-4 768:text-lg">
        <span>{label}</span>
        <input type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
        <RadioDot checked={checked} tone={tone} />
    </label>
);

const PermissionRow = ({ name, label, allowed, onChange }) => {
    return (
        <div className="flex w-full items-center justify-between gap-3 border-b border-lilac-murmur py-4 last:border-b-white 768:py-5">
            <p className="min-w-0 flex-1 font-poppins text-sm text-black 768:text-lg">{label}</p>

            <div className="flex shrink-0 items-center gap-5 768:gap-11">
                <Option label="No" tone="no" name={name} checked={!allowed} onChange={() => onChange?.(false)} />
                <Option label="Yes" tone="yes" name={name} checked={allowed} onChange={() => onChange?.(true)} />
            </div>
        </div>
    );
};

export default PermissionRow;
