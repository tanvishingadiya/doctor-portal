// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Link } from "react-router-dom";
import arrowLeftIcon from "../../../assets/icons/doctor/back_arrow.svg";
import bgBellIcon from "../../../assets/icons/support/bgbell_icon.svg";
import bgUnionIcon from "../../../assets/icons/support/bgunion_icon.svg";
import { dummyNotifications } from "../../../data/support/Notification.js";
import Pagination from "../../../components/support/Pagination.jsx";

const Notifications = () => {
  // -------------------------------------------------------- Empty State ----------------------------------------------------//
  // Shows centered bell illustration if there are no notifications to display
  if (dummyNotifications.length === 0) {
    return (
      <div className="w-full py-24 bg-white flex items-center justify-center p-4 font-poppins">
        <div className="w-full max-w-md flex flex-col items-center gap-6">
          {/* Layered background blob with bell icon centered on top */}
          <div className="relative w-full h-72 flex items-center justify-center">
            <img
              src={bgUnionIcon}
              alt="bgunion_icon"
              className="absolute inset-0 w-full h-full object-contain"
            />
            <img
              src={bgBellIcon}
              alt="bgbell_icon"
              className="relative z-10 w-44 h-44 object-contain"
            />
          </div>
          <div className="w-full font-medium text-lg text-dim-grey text-center">
            No Notifications Yet.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white font-poppins flex flex-col gap-6 p-4 sm:p-6 lg:p-8">

      {/* ----------------------------------------------- Back Button ----------------------------------------------- */}
      <div className="flex justify-end p-[5px]">
        {/* Navigates back to the doctor appointments page */}
        <Link
          to="/doctor/appointments"
          className="flex items-center gap-[9px] font-lato text-sm 768:text-base 1024:text-[18px] text-azul hover:text-deep-blue cursor-pointer"
        >
          <img src={arrowLeftIcon} alt="back_arrow" className="w-5 h-5 1024:w-6 1024:h-6 object-contain" />
          <span>Back</span>
        </Link>
      </div>

      {/* ----------------------------------------------- Notification Cards List ----------------------------------------------- */}
      <div className="w-full flex flex-col gap-4">
        {dummyNotifications.map((item) => {
          
          let borderColor = "border-dodger-blue";
          let titleColor = "text-dodger-blue";

          if (item.type === "created") {
            borderColor = "border-carona";
            titleColor = "text-carona";
          }

          if (item.type === "replied") {
            borderColor = "border-flirt-alert";
            titleColor = "text-flirt-alert";
          }

          return (
            <div
              key={item.id}
              className={`w-full flex flex-col gap-1.5 rounded-xl border bg-white py-4 px-5 ${borderColor}`}
            >
              {/* Notification title on the left and timestamp on the right */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div className={`text-base font-medium leading-normal ${titleColor}`}>
                  {item.title}
                </div>
                <div className="shrink-0 text-sm text-black">
                  {item.time}
                </div>
              </div>

              {/* Notification body message */}
              <div className="text-sm leading-relaxed text-black break-words">
                {item.message}
              </div>
            </div>
          );
        })}
      </div>

      {/* ----------------------------------------------- Pagination Controls ----------------------------------------------- */}
      <div className="w-full pt-2">
        <Pagination
          currentPage={1}
          totalPages={1}
          totalEntries={dummyNotifications.length}
          pageSize={5}
        />
      </div>

    </div>
  );
};

export default Notifications;