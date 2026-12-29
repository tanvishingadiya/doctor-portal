const MetricBars = ({ items }) => (
    <ul className="m-0 flex w-full list-none flex-col gap-4 p-0" aria-label="Patient engagement metrics">
        {items.map((item) => (
            <li key={item.label} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-3 font-poppins text-sm text-shadow-gargoyle 640:text-base">
                    <span className="truncate">{item.label}</span>
                    <span className="shrink-0">{item.percent}%</span>
                </div>

                <div
                    role="progressbar"
                    aria-label={item.label}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={item.percent}
                    className="h-2 w-full overflow-hidden rounded-full bg-orochimaru"
                >
                    <div className="h-full rounded-full" style={{ width: `${item.percent}%`, backgroundColor: item.color }} />
                </div>
            </li>
        ))}
    </ul>
);

export default MetricBars;
