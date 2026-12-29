import avatar from "../../../assets/images/doctor/patient_avatar.png";
import rel_icon from "../../../assets/icons/patient/people_icon_purple.svg";
import clock from "../../../assets/icons/patient/Clock_Yellow.svg";
import eye_icon from "../../../assets/icons/patient/preview_icon.svg";
import edit_icon from "../../../assets/icons/patient/green_edit_icon.svg";
import cancel_icon from "../../../assets/icons/patient/cancel_icon.svg";

const Dependent_card = ({ dependent, onViewProfile }) => {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white px-3 py-4 font-poppins sm:px-4 1024:flex-row 1024:items-center 1024:gap-5">
      <div className="flex min-w-0 items-center gap-3 1024:w-[clamp(180px,18vw,250px)] 1024:shrink-0">
        <img
          src={avatar}
          alt=""
          className="h-11 w-11 shrink-0 rounded-full object-cover 1024:h-12 1024:w-12"
        />

        <div className="min-w-0">
          <p className="font-medium text-black text-[clamp(17px,1vw,20px)]">
            {dependent.name}
          </p>
          <p className="mt-1 text-dim-grey text-[clamp(14px,0.85vw,16px]">
            Age : {dependent.age}
          </p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-2 border-t border-gray-300 pt-3 1024:border-l 1024:border-t-0 1024:py-1 1024:pl-4">
        <div className="flex items-center gap-2 text-dim-gray text-[clamp(16px,0.9vw,18px)]">
          <img src={rel_icon} alt="" className="h-5 w-5 shrink-0" />
          <p>{dependent.relationship}</p>
        </div>

        <div className="flex items-center gap-2 text-laughing-orange text-[clamp(16px,0.9vw,18px)]">
          <img src={clock} alt="" className="h-4 w-4 shrink-0" />
          <p>Last visit: {dependent.lastvisit}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-gray-200 pt-3 1024:ml-auto 1024:justify-end 1024:border-t-0 1024:pt-0">
        <button
          type="button"
          className="flex items-center gap-1.5 whitespace-nowrap text-rainmaker text-[clamp(12px,0.75vw,14px)]"
          onClick={() => onViewProfile(dependent)}
        >
          <img src={eye_icon} alt="" className="h-4 w-4 shrink-0" />
          <p>View Dependent Profile</p>
        </button>

        <button
          type="button"
          className="flex items-center gap-1.5 whitespace-nowrap text-liberty-green text-[clamp(12px,0.75vw,14px)]"
        >
          <img src={edit_icon} alt="" className="h-4 w-4 shrink-0" />
          <p>Edit Details</p>
        </button>

        <button
          type="button"
          className="flex items-center gap-1.5 whitespace-nowrap text-whero-red text-[clamp(12px,0.75vw,14px)]"
        >
          <img src={cancel_icon} alt="" className="h-4 w-4 shrink-0" />
          <p>Remove Dependent</p>
        </button>
      </div>
    </div>
  );
};

export default Dependent_card;