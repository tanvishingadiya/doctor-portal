import messageReadCheckIcon from "../../../assets/icons/doctor/message-read-check.svg";

const MessageFooter = ({ message }) => (
  <div className="flex items-center justify-end gap-[6px] font-lato text-xs leading-5 text-ink-black/70">
    <span>{message.time}</span>
    {message.sender === "doctor" && message.read && <img src={messageReadCheckIcon} alt="Read" title="Read" className="h-[8px] w-[15px] shrink-0" />}
  </div>
);

export default MessageFooter;
