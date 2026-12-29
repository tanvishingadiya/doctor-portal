// Imports
import checkIcon from "../../../assets/icons/doctor/redtick.svg";
import clockIcon from "../../../assets/icons/doctor/clock.svg";
import claimIcon from "../../../assets/icons/doctor/claim.svg";
import earningsIcon from "../../../assets/icons/doctor/earnings.svg";

// Defines the background colours of each summary card and icon box.
const billingSummaryTones = {
    orange: {
        card: "bg-bridal-heath",
        box: "bg-powdered-peach",
    },
    green: {
        card: "bg-azure-mist",
        box: "bg-honeydew-green",
    },
    violet: {
        card: "bg-cloud-break",
        box: "bg-blue-chalk",
    },
    blue: {
        card: "bg-ghost-blue",
        box: "bg-hoarfrost",
    },
};

// Defines the respective icon for each summary card.
const TONE_ICONS = {
    orange: checkIcon,
    green: clockIcon,
    violet: claimIcon,
    blue: earningsIcon,
};

// Displays an individual billing summary card.
const SummaryCard = ({ title, subtitle, tone, value }) => {

    // Gets the background colours and icon based on the tone.
    const { card, box } = billingSummaryTones[tone];
    const icon = TONE_ICONS[tone];

    return (
        <article
            className={`flex min-w-0 flex-col justify-center gap-6 rounded-[10px] px-6 py-6 shadow-[0_4px_12px_rgba(0,0,0,0.09)] 2xl:h-[225px] 2xl:gap-[30px] 2xl:py-0 2xl:pl-10 2xl:pr-6 min-[1800px]:pl-[65px] ${card}`}
        >
            {/* Displays the icon with its background colour. */}
            <span
                className={`flex h-[55px] w-[55px] items-center justify-center rounded-[12px] ${box}`}
            >
                <img
                    src={icon}
                    alt=""
                    aria-hidden="true"
                    className="h-6 w-6 shrink-0 object-contain"
                />
            </span>

            {/* Displays the summary card title and subtitle. */}
            <div className="flex min-w-0 flex-col gap-3">
                <h2 className="font-lato text-lg font-medium leading-6 text-black 2xl:text-[20px]">
                    {title}
                </h2>

                <p className="font-inter text-base leading-[19px] text-hydrocarbon">
                    {value && <strong>{value} · </strong>}{subtitle}
                </p>
            </div>
        </article>
    );
};

export default SummaryCard;