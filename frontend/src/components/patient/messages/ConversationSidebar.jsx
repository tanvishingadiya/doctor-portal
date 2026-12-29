//---------------------Components----------------//

import ConversationItem from "./ConversationItem";
import CollapsedConversationButton from "./CollapsedConversationButton";

//---------------------Icons----------------//

import searchIcon from "../../../assets/icons/doctor/search.svg";
import toggleIcon from "../../../assets/icons/doctor/sidebar-toggle.svg";


const ConversationSidebar = (props) => {

  //---------------------Sidebar Styling----------------//

  // Hide the full conversation list on desktop when collapsed.
  // Keep it visible on mobile screens.
  let sidebarVisibilityClass = "";

  if (!props.isExpanded) {
    sidebarVisibilityClass = "768:hidden";
  }


  //---------------------Return UI----------------//

  return (
    <div className="flex h-full min-h-0 w-full shrink-0 flex-col overflow-hidden border-r border-lilac-murmur bg-ghost-white">

      {/*---------------------Conversation List----------------*/}

      <div
        className={
          "flex h-full min-h-0 flex-1 flex-col " +
          sidebarVisibilityClass
        }
      >

        {/*---------------------Search Box----------------*/}

        {/* Static search design. No search functionality. */}

        <div className="flex shrink-0 items-center gap-2 p-3 640:p-4">

          <div className="flex h-[40px] flex-1 items-center gap-2 overflow-hidden rounded-md border border-ghost bg-white px-3 640:h-[48px]">

            <img
              src={searchIcon}
              alt=""
              className="h-[18px] w-[18px]"
            />

            <input
              type="search"
              placeholder="Search"
              readOnly
              aria-label="Search conversations"
              className="flex-1 bg-transparent font-lato text-sm text-ink-black outline-none placeholder:text-gray-navy 640:text-base"
            />

          </div>


          {/*---------------------Collapse Button----------------*/}

          {/* Collapse the sidebar on desktop screens. */}

          <button
            type="button"
            onClick={props.onToggleExpanded}
            aria-label="Collapse conversation list"
            title="Collapse conversation list"
            className="hidden h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-md border border-ghost hover:bg-wash-me 768:flex 640:h-[48px] 640:w-[48px]"
          >

            <img
              src={toggleIcon}
              alt=""
              className="h-[28px] w-[28px]"
            />

          </button>

        </div>


        {/*---------------------Conversation Tabs----------------*/}

        {/* Static tabs for Figma design. They are not clickable. */}

        <div className="flex shrink-0 flex-nowrap items-center justify-between gap-1 px-3 py-2">

          <div className="flex shrink-0 items-center gap-2 640:gap-3 1280:gap-[35px]">

            {/* All Tab - Active Design */}
            <div className="shrink-0 px-0.5 py-2 font-lato text-xs font-semibold text-black-rock min-[1200px]:text-sm">
              All
            </div>

            {/* Unread Tab - Inactive Design */}
            <div className="shrink-0 px-0.5 py-2 font-lato text-xs font-semibold text-ink-black min-[1200px]:text-sm">
              Unread
            </div>

            {/* Patients Tab - Inactive Design */}
            <div className="shrink-0 px-0.5 py-2 font-lato text-xs font-semibold text-ink-black min-[1200px]:text-sm">
              Patients
            </div>

            {/* Support Tab - Inactive Design */}
            <div className="shrink-0 px-0.5 py-2 font-lato text-xs font-semibold text-ink-black min-[1200px]:text-sm">
              Support
            </div>

          </div>

        </div>


        {/*---------------------Patient Conversations----------------*/}

        {/* Display all dummy conversations without filtering. */}

        <div className="min-h-0 flex-1 space-y-0.5 overflow-x-hidden overflow-y-auto overscroll-contain p-1.5 640:p-2">

          {props.conversations.map((conversation) => (

            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              isActive={conversation.id === props.activeConversationId}
              onSelectConversation={props.onSelectConversation}
            />

          ))}

        </div>

      </div>


      {/*---------------------Collapsed Sidebar----------------*/}

      {/* Show patient avatars when the desktop sidebar is collapsed. */}

      {!props.isExpanded && (

        <div className="hidden h-full min-h-0 w-full flex-col items-center gap-3 overflow-y-auto overscroll-contain py-3 768:flex">

          {/* Expand Sidebar Button */}

          <button
            type="button"
            onClick={props.onToggleExpanded}
            aria-label="Expand conversation list"
            title="Expand conversation list"
            className="flex aspect-square w-[70%] shrink-0 cursor-pointer items-center justify-center rounded-md border border-ghost hover:bg-wash-me"
          >

            <img
              src={toggleIcon}
              alt=""
              className="h-[28px] w-[28px]"
            />

          </button>


          {/*---------------------Patient Avatars----------------*/}

          {props.conversations.map((conversation) => (

            <CollapsedConversationButton
              key={conversation.id}
              conversation={conversation}
              isActive={conversation.id === props.activeConversationId}
              onSelect={props.onSelectConversation}
            />

          ))}

        </div>

      )}

    </div>
  );
};

export default ConversationSidebar;


