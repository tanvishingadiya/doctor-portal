import { useEffect, useRef, useState } from "react";
/* Share options button */
import chatIcon from "../../../../assets/icons/patient/chat_icon.svg";
import ccrIcon from "../../../../assets/icons/patient/ccr_icon.svg";
import emailIcon from "../../../../assets/icons/patient/email_icon.svg";
import shareIcon from "../../../../assets/icons/patient/share_icon.svg";

const ShareOptionsButton = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const shareButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    // Close when clicking outside the trigger, including on a menu option.
    const handleOutsideClick = (event) => {
      if (!shareButtonRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  return (
    <div className="relative">
      <button
        type="button"
        ref={shareButtonRef}
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={className}
      >
        <img src={shareIcon} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
        Share
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-[2px] flex min-h-[130px] w-max max-w-[calc(100vw-2rem)] flex-col items-start justify-center gap-3 rounded-[12px] bg-white px-[20px] py-[18px] shadow-lg">
          <div className="flex min-h-[22px] items-center gap-2.5 whitespace-nowrap font-lato text-[18px] leading-[22px] text-royal-blue">
            <img src={emailIcon} alt="" aria-hidden="true" className="h-[20px] w-auto shrink-0" />
            Email
          </div>
          <div className="flex min-h-[24px] items-center gap-2.5 whitespace-nowrap font-lato text-[20px] leading-6 text-royal-blue">
            <img src={chatIcon} alt="" aria-hidden="true" className="h-[20px] w-[20px] shrink-0" />
            Chat
          </div>
          <div className="flex min-h-[24px] items-center gap-2.5 whitespace-nowrap font-lato text-[20px] leading-6 text-royal-blue">
            <img src={ccrIcon} alt="" aria-hidden="true" className="h-[20px] w-auto shrink-0" />
            CCR
          </div>
        </div>
      )}
    </div>
  );
};

export default ShareOptionsButton;
