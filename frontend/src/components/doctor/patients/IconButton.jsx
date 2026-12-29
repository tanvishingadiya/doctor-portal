
// Reusable icon-only button used for patient table row actions.
//icon is showed inside a clickable button
const IconButton = ({
    label,
    onClick,
    disabled = false,
    children,
}) => (
    <button
        type="button"

        // Prevents the click handler from running when the button is disabled.
        onClick={disabled ? undefined : onClick}

        // Controls whether the button can be clicked.
        disabled={disabled}

        // Provides an accessible name for screen readers.
        aria-label={label}

        // Displays the label when the user hovers over the button.
        title={label}

        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biloxi-blue/40 ${
            disabled
                ? "cursor-default"
                : "cursor-pointer hover:bg-child-of-light"
        }`}
    >
        {/* Displays the icon passed between the component tags. */}
        {children}
    </button>
);

export default IconButton;
