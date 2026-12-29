/* Doctor information imports */
import profileIcon from "../../../assets/images/doctor/standard_doctor_avatar.png";
import videoCallIcon from "../../../assets/icons/patient/videocall_icon.svg";
import getStatusStyle from "../../../utils/patient/getstatus";

/* Doctor information row */
const DoctorInfoRow = ({ doctorName, status, time, consultationType, className = "", onStatusClick }) => (
  <div className={`flex min-h-[50px] min-w-0 items-center gap-2 420:gap-3 sm:gap-6 ${className}`}>
    {/* Doctor photo */}
    <img
      src={profileIcon}
      alt="Doctor"
      className="h-[50px] w-[50px] shrink-0 rounded-full object-cover"
    />

    <div className="flex min-w-0 flex-1 flex-col gap-1">
      {/* Name (left) + status badge (right) */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-1.5 420:gap-x-4 sm:gap-x-7">
        <p className="min-w-0 truncate font-poppins text-[16px] font-medium leading-6 text-noble-black sm:text-[18px] sm:leading-[27px]">
          {doctorName}
        </p>

        {/* Status badge: colour comes from the status name (getstatus.js) */}
        {onStatusClick ? (
          <button
            type="button"
            onClick={onStatusClick}
            className={`${getStatusStyle(status)} shrink-0 whitespace-nowrap rounded-full px-[10px] py-[6px] font-lato text-[12px] leading-[14px]`}
          >
            {status}
          </button>
        ) : (
          <span
            className={`${getStatusStyle(status)} shrink-0 whitespace-nowrap rounded-full px-[10px] py-[6px] font-lato text-[12px] leading-[14px]`}
          >
            {status}
          </span>
        )}
      </div>

      {/* Time + video call */}
      <div className="flex flex-wrap items-center gap-x-[18px] gap-y-1 px-1.5 font-lato text-[12px] leading-[14px] text-noble-black">
        <span className="font-medium">{time}</span>
        <span className="inline-flex items-center gap-2 font-normal">
          <img src={videoCallIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
          {consultationType}
        </span>
      </div>
    </div>
  </div>
);

export default DoctorInfoRow;