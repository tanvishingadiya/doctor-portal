/**
 * TagList
 * ---------------------------------------------------------------------------
 * Row of rounded "pill" tags (medical conditions, allergies, medications,
 * risk indicators). Shows "None reported" when the list is empty.
 *
 * Props:
 *  - items   : array of strings
 *  - variant : "info" (blue, default) | "danger" (red, used for risks)
 *  - size    : "default" | "wide" (roomier, shorter pills used by the Virtual Lobby)
 */
const VARIANT_CLASSES = {
    info: "border-light-sky-blue bg-ghost-blue text-royal-blue",
    danger: "border-salmon-pink bg-light-pink-rose text-firebrick-red",
};

// Padding / height of the pills for each size
const SIZE_CLASSES = {
    default: "px-4 py-1 640:px-5",
    wide: "px-4 py-[3px] leading-[21px] 640:px-[27px]",
};

const TagList = ({ items, variant = "info", size = "default" }) => {
    // Nothing to show -> friendly placeholder instead of an empty gap
    if (!items || items.length === 0) {
        return (
            <p className="m-0 font-lato text-base text-dim-grey">None reported</p>
        );
    }

    return (
        <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
            {items.map((item) => (
                <li
                    key={item}
                    className={`rounded-xl border font-lato text-base ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]}`}
                >
                    {item}
                </li>
            ))}
        </ul>
    );
};

export default TagList;
