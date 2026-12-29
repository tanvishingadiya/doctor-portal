
import infoIcon from "../../../assets/icons/doctor/info.svg";
import backIcon from "../../../assets/icons/doctor/back_arrow.svg";

const ChatHeader = (props) => {

  //---------------------Patient Data----------//

  // Get the selected patient's details from the parent component.
  const conversation = props.conversation;


  //---------------Online Status----------//

  // Display Online or Offline according to the dummy data.
  let onlineStatus = "Offline";

  if (conversation.online) {
    onlineStatus = "Online";
  }


  //--------Return UI------------//

  return (
    <div className="flex h-[56px] shrink-0 items-center justify-between gap-3 border-b border-ghost bg-royal-white px-3 640:h-[64px] 640:px-5 1536:px-6">

      {/*---------------------Patient Details----------------*/}

      <div className="flex items-center gap-3 640:gap-4">

        {/* Back Button - Visible on smaller screens */}
        <button
          type="button"
          onClick={props.onBack}
          aria-label="Back to conversations"
          className="flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-cloud-gray 768:hidden"
        >
          <img
            src={backIcon}
            alt=""
            className="h-[20px] w-[20px] object-contain"
          />
        </button>


        {/* Patient Profile Image */}
        <img
          src={conversation.avatar}
          alt={conversation.name + "'s profile"}
          className="size-[40px] shrink-0 rounded-full object-cover 640:size-[48px]"
        />


        {/* Patient Name and Status */}
        <div>

          <h2 className="truncate font-poppins text-sm font-semibold leading-5 text-ink-black 640:text-[15px] 1536:text-[18px]">
            {conversation.name}
          </h2>

          <p className="font-lato text-xs leading-4 text-asteroid-53545b 640:text-sm">
            {onlineStatus}
          </p>

        </div>

      </div>


      {/*---------------------Patient Information Button----------------*/}

      {/* Open the contact information panel when clicked. */}
      <button
        type="button"
        onClick={props.onInfo}
        aria-label="Contact information"
        aria-expanded={props.isInfoOpen}
        title="Contact information"
        className="flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-cloud-gray"
      >
        <img
          src={infoIcon}
          alt=""
          className="h-[24px] w-[24px] object-contain"
        />
      </button>

    </div>
  );
};

export default ChatHeader;
