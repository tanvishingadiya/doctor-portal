/** Small coloured-circle legend (Audio / Video / Chat). */
const ChartLegend = ({ items, className = "", markerShape = "circle" }) => (
    <ul className={`m-0 flex list-none flex-wrap items-center justify-end gap-x-2.5 gap-y-1 p-0 ${className}`}>
        {items.map((item) => (
            <li key={item.name} className="flex items-center gap-[5px] font-inter text-[10px] leading-3 text-shadow-gargoyle">
                <span
                    aria-hidden="true"
                    className={`inline-block h-[7.5px] w-1.5 border ${markerShape === "circle" ? "rounded-full" : ""}`}
                    style={{ backgroundColor: item.color, borderColor: item.color }}
                />
                {item.name}
            </li>
        ))}
    </ul>
);

export default ChartLegend;
