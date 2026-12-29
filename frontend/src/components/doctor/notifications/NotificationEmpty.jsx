import bgUnionIcon from "../../../assets/icons/support/bgunion_icon.svg";
import bgBellIcon from "../../../assets/icons/support/bgbell_icon.svg";


const NotificationEmpty = () => {
  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-5 py-10 640:min-h-[560px]">
      <div className="relative flex h-[220px] w-full max-w-full items-center justify-center 640:h-[300px] 640:max-w-[60%] 1024:h-[395px] 1024:max-w-[48%]">
        <img
          src={bgUnionIcon}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        />
        <img
          src={bgBellIcon}
          alt="No notifications"
          className="pointer-events-none relative z-10 h-[150px] w-[140px] object-contain 640:h-[205px] 640:w-[190px] 1024:h-[259px] 1024:w-[241px]"
        />
      </div>

      <p className="m-0 px-4 text-center font-poppins text-base font-normal text-Stone-Cold 640:text-lg 1536:text-xl">
        No Notifications Yet.
      </p>
    </div>
  );
};

export default NotificationEmpty;
