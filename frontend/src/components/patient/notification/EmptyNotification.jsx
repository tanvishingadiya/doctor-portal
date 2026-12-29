// Bell illustration shown when there are no notifications
import notifyIcon from "../../../assets/icons/patient/notify_second.svg";

// Shown in place of the notification cards when the list is empty.
const EmptyNotification = () => {
  return (
    // Centered box
    <div className="mx-auto flex min-h-[300px] w-full max-w-[528px] flex-col items-center justify-center gap-[26px] lg:min-h-[450px]">
      {/* Bell illustration */}
      <img
        src={notifyIcon}
        alt=""
        className="h-[180px] w-full max-w-[528px] object-contain lg:h-[249px]"
      />
      {/* Fixed message */}
      <p className="w-full text-center font-Poppins text-[16px] font-medium leading-[30px] text-textSubtle lg:text-[20px]">
        No Notifications Yet.
      </p>
    </div>
  );
};

// Export so the Notification page can use this component
export default EmptyNotification;