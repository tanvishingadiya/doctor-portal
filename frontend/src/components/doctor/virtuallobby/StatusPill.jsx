import Pill from "../common/Pill";
const QUEUE_STATUS = {
    waiting: { label: "Waiting", pillClass: "bg-periwinkle-white text-royal-indigo" },
    ready: { label: "Ready", pillClass: "bg-pale-mint text-liberty-green" },
    reconnecting: { label: "Reconnecting", pillClass: "bg-[#FFF4E5] text-[#F59E0B]" },
    late: { label: "Late", pillClass: "bg-blush-pink text-glowing-brake-disc" },
};

const StatusPill = ({ status }) => {
    const config = QUEUE_STATUS[status];

    // Unknown status -> render nothing instead of crashing the card
    if (!config) return null;

    return <Pill className={`h-[26px] px-3.5 ${config.pillClass}`}>{config.label}</Pill>;
};

export default StatusPill;
