import PeriodSelect from "./PeriodSelect";

const AnalyticsPanel = ({ title, showPeriod, period, onPeriodChange, className = "", children }) => (
    <section
        className={`flex w-full flex-col gap-4 rounded-2xl bg-himalayan-white px-3 pb-6 pt-4 640:px-6 1536:gap-[27px] 1536:pb-10 1536:pl-[51px] 1536:pr-[38px] 1536:pt-[18px] ${className}`}
    >
        <div className="flex min-h-[41px] flex-wrap items-center justify-between gap-3">
            <h2 className="font-poppins text-lg font-medium text-black 1536:text-[20px] 1536:leading-[30px]">
                {title}
            </h2>

            {showPeriod && <PeriodSelect label={title} value={period} onChange={onPeriodChange} />}
        </div>

        {children}
    </section>
);

export default AnalyticsPanel;
