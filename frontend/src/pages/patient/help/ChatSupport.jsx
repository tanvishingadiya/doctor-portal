
// -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { Link } from "react-router-dom";
import { chatMessages } from "../../../data/patient/helpData";

// Import images and icons used in the chat interface.
import profileImage from "../../../assets/images/doctor/patient_avatar.png";
import messageIcon from "../../../assets/icons/patient/message.svg";
import attachmentIcon from "../../../assets/icons/patient/attachment.svg";
import microphoneIcon from "../../../assets/icons/patient/microphone.svg";
import sendIcon from "../../../assets/icons/patient/exact.svg";
import backIcon from "../../../assets/icons/patient/back_button.svg";
import chatConvoIcon from "../../../assets/icons/patient/chat_convo.svg";

// -------------------------------------------------------- Chat Support Component -------------------------------------------------------- //
// Display chat messages or the empty chat screen based on the showEmptyState prop.
const ChatSupport = ({ showEmptyState = false }) => {
  return (
    <main data-chat-support className="w-full min-w-0 bg-white px-[14px] py-[20px] lg:pl-[20px] lg:pr-[13px] lg:py-[30px]">

     
      {/* Provide a link to navigate back to the Help page. */}
      <div className="mb-[30px] flex justify-end lg:pr-[18px]">
        <Link to="/patient/help"
          className="inline-flex items-center gap-[9px] font-lato text-[16px] font-normal text-azul sm:text-[18px] sm:leading-[24px]"
        >
          <img
            src={backIcon}
            alt=""
            className="block h-[20px] w-[20px] shrink-0 object-contain sm:h-[24px] sm:w-[24px]"
          />
          Back
        </Link>
      </div>

      {/* -------------------------------------------------------- Chat Support Section -------------------------------------------------------- */}
      {/* Display the chat section with its heading and background color. */}
      <section
        aria-labelledby="chat-support-title"
        className="w-full min-w-0 rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px] xl:min-h-[772px]"
      >
        {/* Display the Chat Support heading. */}
        <h2
          id="chat-support-title"
          className="mb-[17px] font-poppins text-[20px] font-medium leading-[30px] text-black"
        >
          Chat Support
        </h2>

        {/* Create the white container for chat messages and the message composer. */}
        <div className="flex w-full min-w-0 flex-col rounded-[16px] bg-white py-[20px] xl:min-h-[685px]">

          {/* -------------------------------------------------------- Chat Messages -------------------------------------------------------- */}
          {/* Show the empty chat illustration when requested or when no messages exist. */}
          {showEmptyState || chatMessages.length === 0 ? (
            <div className="flex min-h-[300px] w-full min-w-0 flex-1 items-center justify-center px-[12px] sm:min-h-[420px] sm:px-[20px] xl:min-h-[554px]">
              <img
                src={chatConvoIcon}
                alt="No chat conversations available"
                className="block w-[75%] max-w-[520px] object-contain"
              />
            </div>
          ) : (
            <>
              {/* Display chat messages from the chatMessages data array. */}
              <ul
                aria-label="Chat messages"
                className="mx-[12px] flex min-h-[300px] min-w-0 flex-col gap-[20px] sm:mx-[20px] sm:min-h-[420px] xl:mx-auto xl:min-h-[554px] xl:w-[calc(100%-200px)] xl:gap-[20px] xl:py-[20px]"
              >
                {chatMessages.map((chat, index) => (
                  <li
                    key={chat.id}
                    className={`flex w-full min-w-0 shrink-0 items-start gap-[12px] sm:gap-[28px] xl:min-h-[86px] ${
                      chat.sender === "user"
                        ? "justify-end"
                        : "justify-start"
                    } ${
                      index % 2 === 0 && index < chatMessages.length - 1
                        ? "xl:mb-[2px]"
                        : ""
                    }`}
                  >
                    {/* Show the profile image on the left for support messages. */}
                    {chat.sender !== "user" && (
                      <img
                        src={profileImage}
                        alt="Support"
                        className="aspect-square w-[clamp(38px,4vw,50px)] shrink-0 rounded-full object-cover"
                      />
                    )}

                    {/* Style the message bubble based on the sender and message ID. */}
                    <div
                      className={`min-w-0 max-w-[calc(100%-50px)] rounded-[10px] px-[12px] py-[10px] font-lato text-[14px] font-normal leading-[19px] break-words sm:max-w-[calc(100%-78px)] sm:px-[20px] sm:py-[12px] sm:text-[16px] xl:mt-[43px] xl:min-h-[43px] ${
                        chat.sender === "user"
                          ? "bg-azul text-white"
                          : "bg-white text-black ring-1 ring-inset ring-lilac-murmur"
                      } ${chat.id === 5 ? "xl:py-[2px]" : ""}`}
                    >
                      {/* Display the message text if it exists. */}
                      {chat.text && <p>{chat.text}</p>}

                      {/* Display the attached file name if the message contains a file. */}
                      {chat.file && (
                        <p className="mt-[4px] break-all">
                          {chat.file.name}
                        </p>
                      )}
                    </div>

                    {/* Show the profile image on the right for patient messages. */}
                    {chat.sender === "user" && (
                      <img
                        src={profileImage}
                        alt="You"
                        className="aspect-square w-[clamp(38px,4vw,50px)] shrink-0 rounded-full object-cover"
                      />
                    )}
                  </li>
                ))}
              </ul>

              {/* -------------------------------------------------------- Message Composer -------------------------------------------------------- */}
              {/* Display a message composer below the conversation. */}
              <div className="mx-[12px] mt-[20px] min-w-0 py-[18px] sm:mx-[20px] xl:mx-auto xl:mt-0 xl:min-h-[91px] xl:w-[calc(100%-200px)] xl:px-[14px]">

                {/* Create the message bar with placeholder text and action icons. */}
                <div className="flex min-h-[55px] w-full min-w-0 items-center gap-[6px] rounded-[8px] border-[0.5px] border-overcast-concrete bg-white px-[10px] sm:gap-[18px] sm:px-[12px]">

                  {/* Display the message icon beside the placeholder. */}
                  <img
                    src={messageIcon}
                    alt=""
                    className="block h-[24px] w-[24px] shrink-0 object-contain"
                  />

                  {/* Display placeholder text without an editable input field. */}
                  <span className="min-w-0 flex-1 truncate font-lato text-[14px] font-normal text-black sm:text-[16px]">
                    Type a message...
                  </span>

                  {/* Display attachment, microphone, and send icons without click actions. */}
                  <div className="ml-auto flex shrink-0 items-center gap-[6px] sm:gap-[28px]">

                    {/* Display the attachment icon. */}
                    <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center">
                      <img
                        src={attachmentIcon}
                        alt=""
                        className="block h-[24px] w-[24px] object-contain"
                      />
                    </span>

                    {/* Display the microphone icon. */}
                    <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center">
                      <img
                        src={microphoneIcon}
                        alt=""
                        className="block h-[24px] w-[24px] object-contain"
                      />
                    </span>

                    {/* Display the send icon inside a blue circular background. */}
                    <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-azul p-[4px]">
                      <img
                        src={sendIcon}
                        alt=""
                        className="block h-[20px] w-[20px] object-contain"
                      />
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
};
export default ChatSupport;
