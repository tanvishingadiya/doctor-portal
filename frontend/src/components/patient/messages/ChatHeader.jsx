import videoCallIcon from "../../../assets/icons/patient/video_call.svg";
import phoneIcon from "../../../assets/icons/patient/call.svg";
import backIcon from "../../../assets/icons/doctor/back_arrow.svg";

const ChatHeader = ({ conversation, onBack }) => (
  <div className="flex h-[56px] shrink-0 items-center justify-between gap-3 border-b border-ghost bg-white px-3 640:h-[64px] 640:px-5 1536:px-6">
    <div className="flex min-w-0 items-center gap-3 640:gap-4">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to conversations"
        className="flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-cloud-gray 768:hidden"
      >
        <img src={backIcon} alt="" className="h-[20px] w-[20px] object-contain" />
      </button>

      <img
        src={conversation.avatar}
        alt={`${conversation.name}'s profile`}
        className="size-[40px] shrink-0 rounded-full object-cover 640:size-[48px]"
      />

      <div className="min-w-0">
        <h2 className="truncate font-poppins text-sm font-semibold leading-5 text-ink-black 640:text-[15px] 1536:text-[18px]">
          {conversation.name}
        </h2>
        <p className="truncate font-lato text-xs leading-4 text-asteroid-53545b 640:text-sm">
          {conversation.specialty || (conversation.online ? "Online" : "Offline")}
        </p>
      </div>
    </div>

    <div className="flex shrink-0 items-center gap-3 640:gap-6">
      <button
        type="button"
        disabled
        aria-label="Video call unavailable"
        title="Video call"
        className="flex h-[40px] w-[40px] cursor-not-allowed items-center justify-center"
      >
        <img src={videoCallIcon} alt="" className="h-[24px] w-[24px] object-contain" />
      </button>
      <button
        type="button"
        disabled
        aria-label="Phone call unavailable"
        title="Phone call"
        className="flex h-[40px] w-[40px] cursor-not-allowed items-center justify-center"
      >
        <img src={phoneIcon} alt="" className="h-[20px] w-[20px] object-contain" />
      </button>
    </div>
  </div>
);

export default ChatHeader;
