
const CollapsedConversationButton = (props) => {

  //---------------------Patient Data----------------//

  // Get patient details from ConversationSidebar.jsx.
  const conversation = props.conversation;


  //---------------------ActiveConversation Style----------------//

  // Highlight the selected patient's avatar.
  let activeClass = "hover:bg-wash-me";

  if (props.isActive) {
    activeClass = "bg-wild-sand";
  }


  //---------------------retuernnui----------------//

  return (
    <button
      type="button"
      onClick={() => props.onSelect(conversation)}
      aria-label={"Open " + conversation.name + "'s conversation"}
      title={conversation.name}
      className={
        "relative aspect-square w-[75%] shrink-0 cursor-pointer rounded-lg p-1 transition-colors " +
        activeClass
      }
    >

      {/*---------------------PatientAvatar----------------*/}

      {/* Display the patient's profile image. */}
      <img
        src={conversation.avatar}
        alt={conversation.name}
        className="h-full w-full rounded-full object-cover"
      />


      {/*---------------------Online Indicator----------------*/}

      {/* Show the green dot using the existing dummy data. */}
      {conversation.online && (
        <span className="absolute bottom-1 right-1 size-[12px] rounded-full border border-white bg-atomic-green 1536:bottom-2 1536:right-2" />
      )}

    </button>
  );
};

export default CollapsedConversationButton;
