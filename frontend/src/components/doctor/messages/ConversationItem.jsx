
const ConversationItem = (props) => {

  //---------------------Props----------------//

  // Get patient information from the parent component.
  const conversation = props.conversation;


  //---------------------Active Conversation Style----------------//

  // Highlight the conversation selected by the doctor.
  let activeClass = "bg-white hover:bg-dr-white";

  if (props.isActive) {
    activeClass = "bg-wild-sand";
  }


  //---------------------Return UI----------------//

  return (
    <button
      type="button"
      onClick={() => {
        if (conversation.isOpenable !== false) {
          props.onSelectConversation(conversation);
        }
      }}
      aria-current={props.isActive ? "true" : undefined}
      aria-disabled={conversation.isOpenable === false}
      className={
        "flex min-h-[76px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors 768:min-h-[82px] 1536:min-h-[84px] 640:gap-3 " +
        activeClass
      }
    >

      {/*---------------------Patient Avatar----------------*/}

      <span className="relative block size-[44px] shrink-0 768:size-[48px] 1536:size-[52px]">

        <img
          src={conversation.avatar}
          alt={conversation.name}
          className="h-full w-full rounded-full object-cover"
        />

        {/* Static green dot based on dummy data. */}
        {conversation.online && (
          <span className="absolute bottom-0 right-0 size-[12px] rounded-full border border-white bg-atomic-green" />
        )}

      </span>


      {/*---------------------Patient Details----------------*/}

      <span className="flex min-w-0 flex-1 flex-col gap-1">

        {/* Patient Name */}
        <span className="truncate font-poppins text-[15px] font-semibold leading-5 text-ink-black 1280:text-base 1536:text-[18px]">
          {conversation.name}
        </span>

        {/* Last Message */}
        <span className="truncate font-lato text-[13px] leading-[18px] text-asteroid-53545b 1280:text-sm 1536:text-sm">
          {conversation.lastMessage}
        </span>

      </span>


      {/*---------------------Message Time and Unread Count----------------*/}

      <span className="flex h-[44px] shrink-0 flex-col items-end justify-between 768:h-[46px] 1536:h-[48px]">

        {/* Last Message Time */}
        <span className="whitespace-nowrap font-lato text-[11px] leading-4 text-asteroid-53545b 640:text-xs 1280:text-sm">
          {conversation.time}
        </span>

        {/* Show the dummy unread number when available. */}
        {conversation.unreadCount > 0 && (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-biloxi-blue font-lato text-[11px] font-semibold text-white">
            {conversation.unreadCount}
          </span>
        )}

      </span>

    </button>
  );
};

export default ConversationItem;
