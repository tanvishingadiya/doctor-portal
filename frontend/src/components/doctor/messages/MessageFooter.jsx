
import messageReadCheckIcon from "../../../assets/icons/doctor/message-read-check.svg";

const MessageFooter = (props) => {

  //---------------------Message Data----------------//

  // Get the message details from MessageBubble.jsx.
  const message = props.message;


  //---------------------Return UI----------------//

  return (
    <div
      className="flex shrink-0 items-center justify-end gap-[6px] whitespace-nowrap font-lato text-xs leading-5 text-ink-black/70"
    >

      {/*---------------------Message Time----------------*/}

      {/* Display the time when the message was sent. */}
      <span className="shrink-0 whitespace-nowrap">{message.time}</span>


      {/*---------------------Read Status----------------*/}

      {/* Show the read check icon for doctor messages marked as read. */}
      {message.sender === "doctor" && message.read && (
        <img
          src={messageReadCheckIcon}
          alt="Read"
          title="Read"
          className="h-[8px] w-[15px] shrink-0"
        />
      )}

    </div>
  );
};

export default MessageFooter;
