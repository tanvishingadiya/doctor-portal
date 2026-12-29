import moodGreat from "../../../assets/icons/patient/greate_icon.svg";
import moodGood from "../../../assets/icons/patient/good_icon.svg";
import moodOkay from "../../../assets/icons/patient/okay_icon.svg";
import moodLow from "../../../assets/icons/patient/low_icon.svg";
import moodBad from "../../../assets/icons/patient/bad_icon.svg";


const moods = [
  { id: "great", label: "Great", icon: moodGreat, fillClass: "h-[69%] bg-ocean-in-a-bowl" },
  { id: "good", label: "Good", icon: moodGood, fillClass: "h-[57%] bg-espers-fungus-green" },
  { id: "okay", label: "Okay", icon: moodOkay, fillClass: "h-[44%] bg-apocyan" },
  { id: "low", label: "Low", icon: moodLow, fillClass: "h-[31%] bg-spiced-nectarine" },
  { id: "bad", label: "Bad", icon: moodBad, fillClass: "h-[21%] bg-salmon-pink" },
];

const MoodTracker = () => {
  return (
    // Let the tracker use the space available in its dashboard column.
    <section className="@container/mood flex w-full min-w-0 flex-col gap-[20px] overflow-hidden rounded-[16px] bg-cloud-break p-[16px] @min-[480px]/mood:p-[20px]">
      <h2 className="font-Poppins text-[18px] font-medium leading-[27px] text-black @min-[480px]/mood:text-[20px] @min-[480px]/mood:leading-[30px]">
        How are you feeling today?
      </h2>

      {/* Keep all five moods on one line and spread them across the card. */}
      <div className="flex min-w-0 items-end justify-between gap-[4px] rounded-[14px] border border-purple-crystal bg-white px-[12px] py-[20px] @min-[420px]/mood:px-[30px] @min-[560px]/mood:px-[60px]">
        {moods.map((mood) => (
          // A fixed-width spot keeps each label under its bar.
          <div
            key={mood.id}
            className="flex w-[40px] min-w-0 flex-col items-center gap-[6px]"
          >
            {/* Grey track */}
            <div className="relative h-[160px] w-[30px] shrink-0 rounded-[50px] bg-lilac-murmur @min-[480px]/mood:h-[204px]">
              {/* Coloured fill */}
              <div
                className={`absolute bottom-0 left-0 w-full rounded-[50px] ${mood.fillClass}`}
              >
                {/* Emoji at the top of the fill */}
                <img
                  src={mood.icon}
                  alt={mood.label}
                  className="absolute left-1/2 top-0 h-[30px] w-[30px] -translate-x-1/2 object-contain"
                />
              </div>
            </div>

            <span className="w-full truncate text-center font-Poppins text-[12px] font-normal leading-[21px] text-blackberry-black @min-[480px]/mood:text-[14px]">
              {mood.label}
            </span>
          </div>
        ))}
      </div>

      {/* Note + Submit box  */}
      <div className="flex flex-col gap-[10px] rounded-[14px] border border-cyber-lavender bg-white px-[16px] py-[15px] @min-[480px]/mood:px-[20px]">
        <div className="flex flex-col gap-[15px] @min-[480px]/mood:flex-row @min-[480px]/mood:items-center @min-[480px]/mood:justify-between">
          <div className="w-full font-Lato text-[14px] font-normal leading-[17px] text-blackberry-black">
            Add a note..
          </div>

          <button
            type="button"
            className="group relative w-full overflow-hidden rounded-[15px] bg-biloxi-blue py-[15px] font-Lato text-[20px] font-normal leading-[30px] text-white @min-[480px]/mood:w-[218px] @min-[480px]/mood:shrink-0"
          >
            Submit
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)] transition-all duration-1500 ease-in-out group-hover:translate-x-[450%]"
            />
          </button>
        </div>
      </div>
    </section>
  );
};

export default MoodTracker;