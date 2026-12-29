// -------------------------------------------------------- Button Styles ---------------------------------------------------- //

// Shared button component used across all admin screens
// variant: primary | danger | softDanger | outline | neutral | mint
// radius:  sm / md (10px) | lg (15px)
const variants = {
    primary: "bg-biloxi-blue text-white hover:bg-atlantic-mystique",
    danger: "bg-whero-red text-white hover:bg-firebrick-red",
    softDanger: "border border-calabrese bg-strawberry-blonde text-black hover:bg-cottagecore-sunset",
    outline: "border border-blueberry-whip bg-white text-charcoal-gray hover:bg-cloud-gray",
    neutral: "border border-pebble-gray bg-radiant-moon text-black hover:bg-ephemeral-blue",
    mint: "border border-snow-pea bg-transparent-green text-black hover:bg-mint-gloss",
};

// Corner rounding options
const radii = { sm: "rounded-[10px]", md: "rounded-[10px]", lg: "rounded-[15px]" };

// -------------------------------------------------------- Component ---------------------------------------------------- //

const AdminButton = ({
    children,
    variant = "primary",
    radius = "lg",
    font = "poppins",
    type = "button",
    size = "default",
    shine = false,
    className = "",
    ...rest
}) => {
    // Adds group and overflow clipping when the hover shine sweep is turned on
    const shineClasses = shine ? "group relative overflow-hidden" : "";

    return (
        // Button sizing scales from tiny/micro badges up to full 50px action buttons
        <button
            type={type}
            className={`inline-flex cursor-pointer items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${size === "tiny"
                ? "h-6 px-2 text-[10px]"
                : size === "micro"
                    ? "h-[19px] px-[8px] text-[12px]"
                    : size === "compact"
                        ? "h-8 px-3 text-[14px]"
                        : "h-[50px] px-5 text-[18px] sm:text-[20px]"
                } ${font === "lato" ? "font-lato" : "font-poppins"
                } ${variants[variant]} ${radii[radius]} ${shineClasses} ${className}`}
            {...rest}
        >
            {children}
            {/* Subtle glossy sweep overlay that slides across the button on hover when shine is enabled */}
            {shine && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)] transition-transform duration-1500 ease-in-out group-hover:translate-x-[450%] motion-reduce:transition-none"
                />
            )}
        </button>
    );
};

export default AdminButton;