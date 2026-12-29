
 
//---------------------Components----------------//

import { useState } from "react";
import ConversationItem from "./ConversationItem";
import CollapsedConversationButton from "./CollapsedConversationButton";
import defaultAvatar from "../../../assets/images/doctor/patient_avatar.png";

//---------------------Icons----------------//

import searchIcon from "../../../assets/icons/doctor/search.svg";
import toggleIcon from "../../../assets/icons/doctor/sidebar-toggle.svg";
import filterIcon from "../../../assets/icons/doctor/filter.svg";


const ConversationSidebar = (props) => {
  const [isPresenceFilterOpen, setIsPresenceFilterOpen] = useState(false);

  //---------------------Sidebar Styling----------------//

  // Hide the full conversation list on desktop when collapsed.
  // Keep it visible on mobile screens.
  let sidebarVisibilityClass = "";

  if (!props.isExpanded) {
    sidebarVisibilityClass = "768:hidden";
  }


  //---------------------Return UI----------------//

  return (
    <div className="flex h-full min-h-0 w-full shrink-0 flex-col overflow-hidden border-r border-lilac-murmur bg-white">

      {/*---------------------Conversation List----------------*/}

      <div
        className={
          "flex h-full min-h-0 flex-1 flex-col " +
          sidebarVisibilityClass
        }
      >

        {/*---------------------Search Box----------------*/}

        {/* Search conversations through the backend. */}

        <div className="flex shrink-0 items-center gap-2 border-b border-lilac-murmur p-3 640:p-4">

          <div className="flex h-[40px] flex-1 items-center gap-2 overflow-hidden rounded-md border border-ghost px-3 640:h-[48px]">

            <img
              src={searchIcon}
              alt=""
              className="h-[18px] w-[18px]"
            />

            <input
              type="search"
              value={props.searchValue}
              onChange={(event) => props.onSearchChange(event.target.value)}
              placeholder="Search"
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

        {/* Filter tabs backed by the conversation API. */}

        <div className="flex shrink-0 flex-nowrap items-center justify-between gap-1 border-b border-lilac-murmur px-3 py-2">

          <div className="flex shrink-0 items-center gap-2 640:gap-3 1280:gap-[35px]">

            <button type="button" onClick={() => props.onFilterChange("all")} aria-pressed={props.activeFilter === "all"} className={`shrink-0 border-b-2 px-0.5 py-2 font-lato text-xs font-semibold min-[1200px]:text-sm ${props.activeFilter === "all" ? "border-black-rock text-black-rock" : "border-transparent text-ink-black"}`}>
              All
            </button>

            <button type="button" onClick={() => props.onFilterChange("unread")} aria-pressed={props.activeFilter === "unread"} className={`shrink-0 border-b-2 px-0.5 py-2 font-lato text-xs font-semibold min-[1200px]:text-sm ${props.activeFilter === "unread" ? "border-black-rock text-black-rock" : "border-transparent text-ink-black"}`}>
              Unread
            </button>

            <button type="button" onClick={() => props.onFilterChange("patients")} aria-pressed={props.activeFilter === "patients"} className={`shrink-0 border-b-2 px-0.5 py-2 font-lato text-xs font-semibold min-[1200px]:text-sm ${props.activeFilter === "patients" ? "border-black-rock text-black-rock" : "border-transparent text-ink-black"}`}>
              Patients
            </button>

          </div>


          {/*---------------------Filter Design----------------*/}

          {props.activeFilter !== "patients" && (
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsPresenceFilterOpen((open) => !open)}
                aria-expanded={isPresenceFilterOpen}
                aria-haspopup="menu"
                aria-label="Filter conversations by patient presence"
                className={`flex h-[36px] items-center gap-1 rounded-md border border-ghost px-1.5 font-lato text-xs text-comfort-graphite hover:bg-wash-me min-[1200px]:h-[40px] min-[1200px]:gap-2 min-[1200px]:px-2.5 min-[1200px]:text-sm ${props.presenceFilter !== "all" ? "border-biloxi-blue text-biloxi-blue" : ""}`}
              >
                <img src={filterIcon} alt="" className="h-[17px] w-[17px]" />
                <span>{props.presenceFilter === "all" ? "Filter" : props.presenceFilter === "online" ? "Online" : "Offline"}</span>
              </button>

              {isPresenceFilterOpen && (
                <div
                  role="menu"
                  aria-label="Conversation presence filter"
                  className="absolute right-0 top-full z-40 mt-1 min-w-[140px] rounded-lg border border-ghost bg-white p-1.5 shadow-lg"
                >
                  {[
                    ["all", "All conversations"],
                    ["online", "Online"],
                    ["offline", "Offline"],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      role="menuitemradio"
                      aria-checked={props.presenceFilter === value}
                      onClick={() => {
                        props.onPresenceFilterChange(value);
                        setIsPresenceFilterOpen(false);
                      }}
                      className={`block w-full rounded-md px-3 py-2 text-left font-lato text-sm hover:bg-wash-me ${props.presenceFilter === value ? "bg-ghost-blue font-semibold text-biloxi-blue" : "text-ink-black"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>


        {/*---------------------Patient Conversations----------------*/}

        <div className="min-h-0 flex-1 space-y-0.5 overflow-x-hidden overflow-y-auto overscroll-contain p-1.5 640:p-2">
          {props.activeFilter === "patients" ? (
            props.patientsLoading ? (
              <p className="p-4 text-center font-lato text-sm text-comfort-graphite">Loading assigned patients...</p>
            ) : props.patientsError ? (
              <p role="alert" className="p-4 text-center font-lato text-sm text-red-600">Could not load assigned patients. Please retry.</p>
            ) : props.patients?.length ? (
              props.patients.map((patient) => {
                const patientItem = {
                  id: `patient-${patient.patient_id}`,
                  name: `${patient.first_name || ""} ${patient.last_name || ""}`.trim() || `Patient ${patient.patient_id}`,
                  lastMessage: `Patient ID: PAT-${String(patient.patient_id).padStart(5, "0")} • Start conversation`,
                  time: "",
                  unreadCount: 0,
                  avatar: defaultAvatar,
                  online: false,
                };
                return (
                  <ConversationItem
                    key={patientItem.id}
                    conversation={patientItem}
                    isActive={false}
                    onSelectConversation={() => props.onSelectPatient(patient)}
                  />
                );
              })
            ) : (
              <p className="p-4 text-center font-lato text-sm text-comfort-graphite">No assigned patients match your search.</p>
            )
          ) : props.conversations.length === 0 ? (
            <p className="p-4 text-center font-lato text-sm text-comfort-graphite">
              {props.presenceFilter === "online"
                ? "No online conversations."
                : props.presenceFilter === "offline"
                  ? "No offline conversations."
                  : "No conversations match this search or filter."}
            </p>
          ) : props.conversations.map((conversation) => (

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
