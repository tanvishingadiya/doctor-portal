import { useEffect, useRef, useState } from "react";
import CommonTextField from "../../common/CommonTextField";

//---------------------Images and Icons----------------//

import plusIcon from "../../../assets/icons/doctor/plus.svg";
import sendIcon from "../../../assets/icons/doctor/send_message.svg";
import documentIcon from "../../../assets/icons/doctor/document.svg";
import imageIcon from "../../../assets/icons/doctor/image1.svg";
import audioIcon from "../../../assets/icons/doctor/audio.svg";
import microphoneIcon from "../../../assets/icons/doctor/voice_mic.svg";


const MessageComposer = () => {

  //---------------------States----------------//

  // Store the message typed by the doctor.
  const [draft, setDraft] = useState("");

  // Control whether the attachment menu is visible or hidden.
  const [showAttachments, setShowAttachments] = useState(false);
  const composerRef = useRef(null);

  // Close the attachment menu when the user clicks outside the composer.
  useEffect(() => {
    if (!showAttachments) return;

    const handleOutsideClick = (event) => {
      if (!composerRef.current?.contains(event.target)) {
        setShowAttachments(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    return () => document.removeEventListener("pointerdown", handleOutsideClick);
  }, [showAttachments]);


  //---------------------Attachment Menu----------------//

  // Open the attachment menu when the plus button is clicked.
  // Click the plus button again to close the menu.
  const toggleAttachments = () => {
    setShowAttachments(!showAttachments);
  };


  //---------------------Return UI----------------//

  return (
    <div ref={composerRef} className="relative shrink-0 bg-ghost-white px-3 py-2 640:px-5 640:py-3 1536:px-[30px]">


      {/*---------------------Attachment Options----------------*/}

      {/* Show these options when the plus button is clicked. */}

      {showAttachments && (
        <div className="absolute bottom-full left-3 z-50 mb-0 w-[166.5px] overflow-hidden rounded-xl border border-ghost bg-white py-1 shadow-lg 640:left-5">

          {/* Document Option */}
          <div className="flex w-full items-center gap-2.5 py-2 pl-3.5 pr-4 text-left font-poppins text-[15px] text-ink-black">

            <img
              src={documentIcon}
              alt=""
              className="h-6 w-6 shrink-0 object-contain"
            />

            <span>Document</span>

          </div>


          {/* Image Option */}
          <div className="flex w-full items-center gap-3 px-4 py-2 text-left font-poppins text-[15px] text-ink-black">

            <img
              src={imageIcon}
              alt=""
              className="h-5 w-5 shrink-0 object-contain"
            />

            <span>Image</span>

          </div>


          {/* Audio Option */}
          <div className="flex w-full items-center gap-3 px-4 py-2 text-left font-poppins text-[15px] text-ink-black">

            <img
              src={audioIcon}
              alt=""
              className="h-5 w-5 shrink-0 object-contain"
            />

            <span>Audio</span>

          </div>

        </div>
      )}


      {/*---------------------Message Input Box----------------*/}

      <div className="flex min-h-[46px] items-center gap-2 rounded-[10px] border border-ghost bg-white px-3 640:min-h-[52px] 640:gap-3 640:px-4">


        {/*---------------------Plus Button----------------*/}

        {/* Open or close the attachment options. */}
        <button
          type="button"
          onClick={toggleAttachments}
          aria-label="Add attachment"
          aria-expanded={showAttachments}
          className="flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-dr-white 640:h-[40px] 640:w-[40px]"
        >

          <img
            src={plusIcon}
            alt=""
            className="h-[20px] w-[20px] object-contain"
          />

        </button>


        {/*---------------------Message Text Field----------------*/}

        {/* Store whatever the doctor types in the draft state. */}
        <CommonTextField
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Type a message...."
          aria-label="Type a message"
          className="h-[36px] flex-1 bg-transparent font-lato text-[13px] text-ink-black placeholder:text-comfort-graphite 640:text-sm 1536:text-sm"
        />

{/*---------------------Send / Microphone Icon----------------*/}

{draft.trim() !== "" ? (

  // Show Send icon when the doctor types a message.
  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-biloxi-blue 640:h-9 640:w-9">

    <img
      src={sendIcon}
      alt=""
      className="h-[20px] w-[20px] object-contain"
    />

  </div>

) : (

  // Show Microphone icon when the message field is empty.
  <div className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full 640:h-[40px] 640:w-[40px]">

    <img
      src={microphoneIcon}
      alt=""
      className="h-[20px] w-[20px] object-contain 640:h-[24px] 640:w-[24px]"
    />

  </div>

)}

      </div>

    </div>
  );
};

export default MessageComposer;

