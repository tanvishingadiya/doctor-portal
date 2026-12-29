const CollapsedConversationButton = ({ conversation, isActive, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(conversation)}
    aria-label={`Open ${conversation.name}'s conversation`}
    title={conversation.name}
    className={`relative aspect-square w-[75%] shrink-0 cursor-pointer rounded-lg p-1 transition-colors ${isActive ? "bg-active-conversation" : "hover:bg-wash-me"}`}
  >
    <img src={conversation.avatar} alt={conversation.name} className="h-full w-full rounded-full object-cover" />
    {conversation.online && <span className="absolute bottom-1 right-1 size-[12px] rounded-full border border-white bg-atomic-green 1536:bottom-2 1536:right-2" />}
  </button>
);

export default CollapsedConversationButton;
