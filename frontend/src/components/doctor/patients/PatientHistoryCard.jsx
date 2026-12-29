
//for historycard of patient
const PatientHistoryCard = ({ rows, emptyMessage = "No appointment history yet." }) => (
    <section className="box-border min-w-0 rounded-2xl bg-child-of-light p-[10px] 2xl:min-h-[238px]">
        {/* Card heading. */}
        <h2 className="mb-[10px] font-poppins text-[18px] font-medium leading-[30px] text-black 2xl:text-[20px]">
            Patient History
        </h2>

        <div className="box-border flex flex-col gap-[10px] rounded-[14px] border border-bellflower-blue bg-white p-[14px] 2xl:min-h-[178px]">
            {/* Display each history entry with its time and description. */}
            {rows.length ? rows.map(([time, text]) => (
                <div
                    key={`${time}-${text}`}
                    className="grid grid-cols-[minmax(0,100px)_minmax(0,1fr)] items-center gap-[10px] font-poppins text-[14px] font-normal leading-[24px] text-overcast-concrete 2xl:text-[16px]"
                >
                    {/* Time of the history entry. */}
                    <span>{time}</span>

                    {/* Description of the patient's history. */}
                    <span className="break-words">{text}</span>
                </div>
            )) : <p className="m-0 py-3 font-poppins text-sm text-dim-grey">{emptyMessage}</p>}
        </div>
    </section>
);

export default PatientHistoryCard;
