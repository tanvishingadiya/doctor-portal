
// Reusable coloured badge used for conditions, allergies, vaccination,
// frequency labels and other patient information.
const TONES = {
//styling of each tone according to the need
    blue: "border-light-sky-blue bg-ghost-blue text-royal-blue",
    green: "border-liberty-green bg-pale-mint text-liberty-green",
    amber: "border-statusInProgress bg-silky-tofu text-statusInProgress",
    yellow: "border-golden-yellow bg-ivory-yellow text-golden-yellow",
    red: "border-salmon-pink bg-light-pink-rose text-firebrick-red",
};

// Defines the two available badge shapes.
const SHAPES = {
    // Regular bordered badge used inside overview cards.
    badge: "rounded-xl border px-4 py-1 text-sm 2xl:px-[23px] 2xl:text-[16px]",

    // Smaller rounded pill used beside patient names.
    pill: "rounded-3xl border border-transparent px-2.5 py-1.5 text-[12px]",
};

// Displays a badge using the selected colour and shape.
const OverviewBadge = ({ tone = "blue", shape = "badge", children }) => (
    <span
        className={`inline-flex max-w-full items-center justify-center whitespace-nowrap font-lato leading-[1.2] ${SHAPES[shape]} ${TONES[tone]}`}
    >
        {/* Displays the badge text passed between the component tags. */}
        {children}
    </span>
);

export default OverviewBadge;
