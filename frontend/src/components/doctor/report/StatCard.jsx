/** One of the six metric cards at the top of Reports & Analytics. */
const StatCard = ({ title, value, change, note, noteColor, bg, large = false }) => (
    <article
        className="flex min-h-[160px] w-full flex-col justify-center gap-3 rounded-[10px] px-6 py-5 shadow-[0_4px_12px_rgba(0,0,0,0.09)] 1280:w-[330px] 1280:shrink-0 1536:h-[200px] 1536:justify-start 1536:pl-[33px] 1536:pt-[24px]"
        style={{ backgroundColor: bg }}
    >
        <h2
            className={`font-lato font-medium text-black ${
                large ? "text-xl leading-[26px] 1536:text-[22px]" : "text-lg leading-6 1536:text-[20px]"
            }`}
        >
            {title}
        </h2>

        <p className="font-lato text-[32px] font-medium leading-[48px] text-black 1536:text-[40px]">
            {value}
        </p>

        {change ? (
            <p className="font-inter text-sm leading-[19px] text-shadow-gargoyle 1536:text-[16px]">
                <span style={{ color: noteColor }}>{change}</span> {note}
            </p>
        ) : (
            <p className="font-inter text-sm leading-[19px] 1536:text-[16px]" style={{ color: noteColor }}>
                {note}
            </p>
        )}
    </article>
);

export default StatCard;
