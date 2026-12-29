const ChartBox = ({ title, legend, children, className = "", titleAlign = "center", titleClassName = "", backgroundColor }) => (
    <figure
        className={`@container relative m-0 flex w-full flex-col gap-3 rounded-[10px] border border-shadow-gargoyle bg-white px-2 pb-3 pt-3 640:px-4 1536:pt-[13px] ${className}`}
        style={backgroundColor ? { backgroundColor } : undefined}
    >
        <figcaption className={`${titleAlign === "left" ? "text-left" : "text-center"} ${titleClassName || "font-inter text-sm text-shadow-gargoyle 1536:text-[16px] 1536:leading-[19px]"}`}>
            {title}
        </figcaption>

        {legend && <div className="@lg:absolute @lg:right-4 @lg:top-4">{legend}</div>}

        {children}
    </figure>
);

export default ChartBox;
