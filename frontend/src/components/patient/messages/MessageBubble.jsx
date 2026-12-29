import MessageFooter from "./MessageFooter";

//---------------------Images and Icons----------------//

import imageIcon from "../../../assets/icons/doctor/message_image_preview.svg";
import pdfIcon from "../../../assets/icons/doctor/message_pdf_file.svg";
import downloadIcon from "../../../assets/icons/doctor/message_download.svg";
import playIcon from "../../../assets/icons/doctor/message_play.svg";
import microphoneIcon from "../../../assets/icons/doctor/voice_mic.svg";
import doctorAvatar from "../../../assets/images/doctor/standard_doctor_avatar.png";


const MessageBubble = (props) => {

  //---------------------Message Data----------------//

  // Get the message details passed from Messages.jsx.
  const message = props.message;


  //---------------------Message Styling----------------//

  // Set message position and background according to the sender.
  let alignmentClass = "mr-auto items-start";
  let messageColorClass = "bg-white";
  let senderWidthClass = "640:max-w-[449px]";

  if (message.sender === "doctor") {
    alignmentClass = "ml-auto items-end";
    messageColorClass = "bg-soothing-baby-blue";
    senderWidthClass = "640:max-w-[449px]";
  }

  if (message.dateLabel) {
    senderWidthClass = "640:max-w-[670px]";
  }


  //---------------------Return UI----------------//

  return (
    <div className={"flex w-full flex-col " + alignmentClass}>


      {/*---------------------Text Message----------------*/}

      {message.type === "text" && (
        <div
          className={
            "relative w-fit max-w-[92%] rounded-[10px] border border-ghost px-3.5 py-2.5 640:min-h-[56px] 640:px-[22px] 640:py-[15px] " +
            senderWidthClass + " " + messageColorClass
          }
        >

          {/* Display the message text from dummy data. */}
          <p className="break-words font-lato text-[13px] leading-[18px] text-asteroid-514f56 640:text-base 640:leading-[22px]">
            {message.text}
          </p>

          {/* Display message time and read status. */}
          <div className="640:absolute 640:bottom-0 640:right-2">
            <MessageFooter message={message} />
          </div>

        </div>
      )}


      {/*---------------------Image Message----------------*/}

      {message.type === "image" && (
        <div className="relative h-[108px] w-full max-w-[360px] overflow-hidden rounded-[10px] border border-ghost bg-orochimaru 640:h-[120px] 1024:h-[138px] 1024:max-w-[449px]">

          {/* Show the image placeholder from the Figma design. */}
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-3 text-center text-asteroid-514f56">

            <img
              src={imageIcon}
              alt=""
              className="shrink-0"
            />

            <span className="font-lato text-sm 640:text-base 640:leading-5">
              Tap to view Image
            </span>

          </div>

          {/* Display message time below the image. */}
          <div className="absolute bottom-1 right-2">
            <MessageFooter message={message} />
          </div>

        </div>
      )}


      {/*---------------------Audio Message----------------*/}

      {message.type === "audio" && (
        <div className="relative h-[112px] w-full max-w-[380px] rounded-[10px] border border-ghost bg-white 640:h-[120px] 1024:h-[135px] 1024:max-w-[466px]">

          <div className="absolute inset-x-2 top-2 flex h-[72px] items-center gap-2 rounded-[10px] border border-soothing-baby-blue bg-soothing-baby-blue px-2 640:h-[82px] 640:gap-2 640:pl-2 640:pr-6 1024:top-[12px] 1024:h-[98px] 1024:gap-3">

            {/* Show doctor profile image with microphone icon. */}
            <div className="relative shrink-0">

              <img
                src={doctorAvatar}
                alt="Doctor"
                className="size-[44px] rounded-full object-cover 640:size-[56px] 1024:size-[66px]"
              />

              <img
                src={microphoneIcon}
                alt=""
                className="absolute -bottom-1 -right-1 h-[14px] w-[10px] object-contain"
              />

            </div>


            {/* Static audio play button and duration. */}
            <div className="flex shrink-0 flex-col items-start">
              <button
                type="button"
                disabled
                aria-label="Voice playback unavailable"
                className="flex h-6 w-6 cursor-not-allowed items-center justify-center text-hydrocarbon"
              >
                <img src={playIcon} alt="" aria-hidden="true" className="h-[14px] w-[13px]" />
              </button>

              <span className="font-lato text-base leading-5 text-asteroid-514f56">
                {message.duration}
              </span>
            </div>


            {/* Display waveform and its dotted progress line. */}
            <div className="flex h-7 flex-1 items-center" aria-hidden="true">
              <div className="flex shrink-0 items-center gap-[2px]">
                {message.waveformBars.slice(0, 8).map((height, index) => (
                  <span
                    key={index}
                    className="w-[2px] rounded-full bg-hydrocarbon opacity-80"
                    style={{ height }}
                  />
                ))}
              </div>
              <span className="ml-1 flex-1 border-b border-dotted border-hydrocarbon" />
            </div>


            {/* Display download icon. */}
            <img
              src={downloadIcon}
              alt=""
              className="h-[29px] w-[29px] shrink-0"
            />

          </div>

          {/* Display message time below the audio. */}
          <div className="absolute bottom-px right-2">
            <MessageFooter message={message} />
          </div>

        </div>
      )}


      {/*---------------------Document Message----------------*/}

      {message.type === "file" && (
        <div className="relative h-[124px] w-full max-w-[466px] rounded-[10px] border border-ghost bg-ghost-white 640:h-[135px]">

          <div className="absolute inset-x-2 top-2 flex h-[88px] items-center gap-2 rounded-[10px] bg-orochimaru px-3 640:top-[12px] 640:h-[98px] 640:gap-2.5 640:pl-4 640:pr-8">

            {/* Display PDF icon. */}
            <img
              src={pdfIcon}
              alt="PDF"
              className="shrink-0"
            />


            {/* Show document name and file size from dummy data. */}
            <div className="flex-1">

              <p className="truncate font-lato text-sm text-asteroid-514f56 640:text-base 640:leading-6">
                {message.fileName}
              </p>

              <p className="font-lato text-sm text-asteroid-514f56 640:text-base 640:leading-6">
                {message.fileSize}
              </p>

            </div>

            {/* Display download icon. */}
            <img
              src={downloadIcon}
              alt=""
              className="mr-2 h-[29px] w-[29px] shrink-0 640:mr-0"
            />

          </div>

          {/* Display message time below the document. */}
          <div className="absolute bottom-px right-2">
            <MessageFooter message={message} />
          </div>

        </div>
      )}

    </div>
  );
};

export default MessageBubble

