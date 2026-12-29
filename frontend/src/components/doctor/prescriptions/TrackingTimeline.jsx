const TrackingTimeline = ({ steps }) => {
    return (
        <ol className="m-0 list-none p-0">
            {steps.map((step, index) => {
                const next = steps[index + 1];
                const lineClass = next?.isDone ? "bg-apple-green" : "bg-graphite";

                return (
                    <li key={step.label} className="relative pb-6 pl-8 last:pb-0">
                        {next && <span className={`absolute left-[4px] top-3 h-full w-px ${lineClass}`} aria-hidden="true" />}
                        <span
                            className={`absolute left-0 top-1.5 h-[9px] w-[9px] rounded-full border ${
                                step.isDone ? "border-apple-green bg-apple-green" : "border-graphite bg-white"
                            }`}
                            aria-hidden="true"
                        />
                        <p className="m-0 font-poppins text-base font-semibold text-black">{step.label}</p>
                        <p className="m-0 font-poppins text-[13px] text-black">{step.caption}</p>
                    </li>
                );
            })}
        </ol>
    );
};

export default TrackingTimeline;
