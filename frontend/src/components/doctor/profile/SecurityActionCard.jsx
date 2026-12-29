//---------------------Imports----------------//
import profileShieldCheckIcon from "../../../assets/icons/doctor/profile_shield_check.svg";
import profileLockIcon from "../../../assets/icons/doctor/profile_lock.svg";

//---------------------Security Action Card----------------//
const SecurityActionCard = ({ type, title, description, onClick }) => {
  const isPassword = type === "password";

  // Select icon and background based on action type
  const iconSource = isPassword
    ? profileLockIcon
    : profileShieldCheckIcon;

  const iconBackgroundClass = isPassword
    ? "bg-chrome-white-e6f0fb"
    : "bg-aqua-squeeze";

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[76px] w-full max-w-[1363px] cursor-pointer items-center gap-3 rounded-[10px] border border-american-glory bg-white p-3 text-left shadow-profile-card transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apocyan 640:min-h-[95px] 640:gap-5 640:p-[10px]"
    >
      {/* Action icon */}
      <span
        className={`flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full 640:h-[60px] 640:w-[60px] ${iconBackgroundClass}`}
      >
        <img
          src={iconSource}
          alt=""
          className="h-6 w-6 640:h-[28px] 640:w-[28px]"
        />
      </span>

      {/* Action title and description */}
      <span className="flex flex-1 flex-col gap-1.5 640:gap-2">
        <span className="font-lato text-[15px] font-semibold leading-[19px] text-black 640:text-lg 640:leading-[22px]">
          {title}
        </span>

        <span className="font-lato text-[13px] font-medium leading-[18px] text-cool-gray 640:text-base 640:leading-[19px]">
          {description}
        </span>
      </span>
    </button>
  );
};

export default SecurityActionCard;
