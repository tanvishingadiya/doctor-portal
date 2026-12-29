//displays schedule for date in monthly view

import useRowLimit from "./useRowLimit";

//colors for bg and border of each slot type
const SLOT_STYLES = {
    available: "border-sea-treasure bg-sea-treasure/50",
    blocked: "border-bellflower-blue bg-bellflower-blue/50",
    exception: "border-honeyed-glow bg-honeyed-glow/50",
    booked: "border-dusty-periwinkle bg-dusty-periwinkle/50",
    pending: "border-honeyed-glow bg-honeyed-glow/50",
};

//displays main view of the page
const DayScheduleCard = ({ dateLabel, schedule, emptyMessage }) => {
    const listRef = useRowLimit(schedule, "article", 4);
    return (
    <section className="min-w-0 flex-1 rounded-[10px] border border-bellflower-blue bg-white px-3 py-5 sm:px-6 2xl:px-8 2xl:pb-8 2xl:pt-7">
        {/*displays selected date in heading */}       
        <h2 className="font-poppins text-lg font-medium text-black sm:text-xl">
            Schedule for {dateLabel}
        </h2>

        {/*check it date available or not*/}
        {schedule.length > 0 ? (
            //display slots when record available
            <div ref={listRef} className="mt-5 flex flex-col gap-4 overflow-y-auto overscroll-y-contain 2xl:mt-[33px] [&>article]:shrink-0">
                {schedule.map((slot) => (
                    <article
                        key={slot.id}
                        className={`rounded-[10px] border p-3 font-poppins text-black 2xl:p-[13px] ${
                            SLOT_STYLES[slot.type]
                        } ${slot.stats.length === 0 ? "2xl:min-h-[91px]" : ""}`}
                    >
                        {/*diplays time and current status*/}
                        <p className="flex flex-wrap items-center gap-1 text-base font-medium sm:text-[18px]">
                            <span>
                                {slot.start} - {slot.end}
                            </span>
                            {/* keep time and status seperate using bullet*/}
                            <span aria-hidden="true" className="px-1.5">
                                &bull;
                            </span>
                            <span>{slot.status}</span>
                        </p>
                        
                        {/*description of slot*/}
                        <p className="mt-2 text-sm 2xl:mt-3.5 2xl:text-[15px]">
                            {slot.description}
                        </p>

                        {slot.stats.length > 0 && (
                            <p className="mt-2 flex flex-wrap items-center gap-x-1 text-sm 2xl:text-[15px]">
                                {slot.stats.map((stat, index) => (
                                    <span key={stat}>
                                        {/*bullet seperatoe btw statistics*/}
                                        {index > 0 && (
                                            <span
                                                aria-hidden="true"
                                                className="pr-2"
                                            >
                                                &bull;
                                            </span>
                                        )}
                                        {stat}
                                    </span>
                                ))}
                            </p>
                        )}
                    </article>
                ))}
            </div>
        ) : (
            //msg when no slot exist
            <div className="mt-5 flex min-h-48 items-center justify-center rounded-[10px] border border-dashed border-bellflower-blue p-6 text-center">
                <p className="font-lato text-sm text-dim-grey">
                    {emptyMessage}
                </p>
            </div>
        )}
    </section>
    );
};

export default DayScheduleCard;
