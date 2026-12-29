// Divider + heading + divider, then the rows underneath.
const SectionHeading = ({ children, compact = false }) => {
    return (
        <div className={`flex w-full flex-col ${compact ? "gap-[6px]" : "gap-4"}`}>
            <hr className="w-full border-t border-crater-crawler" />
            <h2 className={`font-poppins font-medium text-black ${compact ? "text-[12px]" : "text-[18px] sm:text-[20px]"}`}>{children}</h2>
            <hr className="w-full border-t border-crater-crawler" />
        </div>
    );
}

// Label / value list. labelWidth sets where the values line up.
const labelWidthClasses = {
    176: "sm:w-[176px]",
    200: "sm:w-[200px]",
    400: "sm:w-[400px]",
};

const InfoList = ({ rows, labelWidth = 200, compact = false }) => {
    return (
        <dl className={`flex w-full flex-col ${compact ? "gap-0" : "gap-[3px]"}`}>
            {rows.map(({ label, value }) => (
                <div key={label} className={`flex flex-col ${compact ? "sm:flex-row sm:items-baseline sm:gap-x-2" : "sm:flex-row sm:items-baseline sm:gap-x-4"}`}>
                    <dt
                        className={`shrink-0 font-poppins text-black ${labelWidthClasses[labelWidth] ?? labelWidthClasses[200]} ${compact ? "text-[10px]" : "text-[15px] sm:text-[18px]"}`}
                    >
                        {label}
                    </dt>
                    <dd className={`font-poppins font-medium text-black ${compact ? "text-[11px]" : "text-[18px] sm:text-[20px]"}`}>{value}</dd>
                </div>
            ))}
        </dl>
    );
}

export { SectionHeading, InfoList }
