
// Colour combinations available for different chip types.

const TONES = {
    blue: "border-light-sky-blue bg-ghost-blue text-royal-blue",
    green: "border-weird-green bg-honeydew-green text-liberty-green",
    amber: "border-sunflower-valley bg-beeswax-xona text-orange-outburst",
    yellow: "border-goldenrod bg-lemon-chiffon-pie text-retro-vibe",
    red: "border-salmon-pink bg-light-pink-rose text-firebrick-red",
    gray: "border-nickel-gray bg-crystal-bell text-nickel-gray",
    refillGreen: "border-welsh-green bg-soft-petals text-st-patricks-green",
    refillAmber: "border-statusInProgress bg-silky-tofu text-burnt-amber",
    refillRed: "border-glowing-brake-disc bg-light-pink-rose text-firebrick-red",
    refillGray: "border-santas-grey bg-cloud-gray text-rogue-blue",
};

//chip sizes that being used.
const SIZES = {
    sm: "px-2 py-0.5 text-[12px]",
    md: "px-2.5 py-1 text-[13px] 2xl:text-[14px]",
    lg: "px-3 py-1 text-[14px] 2xl:px-[23px] 2xl:text-[16px]",
};

// Reusable chip component.
// children contains the text displayed inside the chip.
// tone controls its colour, size controls its dimensions,

const PatientChip = ({
    tone = "blue",
    size = "md",
    children,
    className = "",
}) => (
    <span
        className={`inline-flex max-w-full min-w-0 items-center justify-center rounded-[4px] border font-lato leading-[1.2] ${TONES[tone]} ${SIZES[size]} whitespace-normal break-words ${className}`}
    >
        {children}
    </span>
);

export default PatientChip;
