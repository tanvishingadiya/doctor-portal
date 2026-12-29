import useRowLimit from "./useRowLimit";

// Reusable styling for the table heading cells
const HEAD_CELL =
    "h-14 border border-bellflower-blue/50 p-0 text-center font-poppins text-sm font-medium text-black xl:text-base 2xl:h-[72px] 2xl:text-[18px]";

// Reusable styling for the table body cells
const BODY_CELL =
    "h-14 border border-bellflower-blue/50 p-0 text-center 2xl:h-[72px]";

const WeeklyGrid = ({ days, timeSlots, slots }) => {
    const gridRef = useRowLimit(timeSlots, "tbody tr", 6);
    return (
    <div ref={gridRef} className="w-full min-w-0 overflow-auto overscroll-y-contain rounded-[14px] bg-white">

        {/* Main weekly availability table */}
        <table
            aria-label="Weekly availability"
            className="w-full min-w-[640px] table-fixed border-collapse"
        >
            {/* Defines the width of the Time column and weekday columns */}
            <colgroup>
                {/* Width of the first column containing time ranges */}
                <col style={{ width: "12.676%" }} />

                {/* Creates one column for each weekday */}
                {days.map((day) => (
                    <col key={day} style={{ width: "12.475%" }} />
                ))}
            </colgroup>

            {/* Table heading section */}
            <thead className="sticky top-0 z-10 bg-white">
                <tr>
                    {/* time column heading */}
                    <th scope="col" className={HEAD_CELL}>
                        Time
                    </th>

                    {/*weekday heading */}
                    {days.map((day) => (
                        <th key={day} scope="col" className={HEAD_CELL}>
                            {day}
                        </th>
                    ))}
                </tr>
            </thead>

            {/* Table body containing time slots and their availability */}
            <tbody>
                {/* Creates one row for every time range */}
                {timeSlots.map((time, row) => (
                    <tr key={time}>

                        {/* Displays the current time range in the first column */}
                        <th
                            scope="row"
                            className={`${BODY_CELL} px-2 font-poppins text-[13px] font-normal text-overcast-concrete 2xl:text-[15px]`}
                        >
                            {time}
                        </th>

                        {/* Creates one schedule cell for each weekday */}
                        {days.map((day, column) => (
                            <td key={day} className={BODY_CELL}>

                                {/* Gets the status for the current time row and weekday column */}
                                {slots[row]?.[column]?.map((slot) => (
                                    <p key={slot.id} className="px-1 text-xs text-dim-grey">{slot.status}</p>
                                ))}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
    );
};

export default WeeklyGrid;
