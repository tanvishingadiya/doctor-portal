import { useState } from "react";
import doctorImg from "../../../assets/images/doctor/standard_doctor_avatar.png";
import docIcon from "../../../assets/icons/patient/description_document.svg";
import eye_icon from "../../../assets/icons/patient/view_icon.svg";
import downloadIcon from "../../../assets/icons/patient/download_icon.svg";
import shareIcon from "../../../assets/icons/patient/share_icon.svg";
import email_button_blue from "../../../assets/icons/patient/email_button_blue.svg"
import chat_button_blue from "../../../assets/icons/patient/chat_button_blue.svg"
import ccricon from "../../../assets/icons/patient/ccr_icon.svg"
const Consultation_card = ({ consultation }) => {
  const [showShareOptions, setShowShareOptions] = useState(false);

  return (
    <div className="relative rounded-xl border border-lilac-murmur bg-white p-3 font-poppins sm:p-4">
      {/* Top: doctor info + status badge */}
      <div className="flex items-start gap-3">
        <img
          src={doctorImg}
          alt="doctor"
          className="h-12 w-12 shrink-0 rounded-full object-cover 1024:h-14 1024:w-14"
        />

        <div className="min-w-0 flex-1">
          <p className="font-medium text-charcoal text-[clamp(16px,0.95vw,18px)]">
            {consultation.doctor}
          </p>

          <p className="mt-1 inline-block max-w-full rounded bg-periwinkle-white px-2 text-royal-blue text-[clamp(14px,0.8vw,16px)]">
            {consultation.specialty}
          </p>

          <p className="mt-1 text-dim-grey text-[clamp(14px,0.8vw,16px)]">
            {consultation.date}
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-green-100 px-2 py-1 text-green-600 text-[clamp(10px,0.65vw,12px]">
          {consultation.status}
        </span>
      </div>

      {/* Note */}
      <div className="mt-3 flex items-start gap-2 border-t border-gray-200 pt-3 text-dim-grey text-[clamp(12px,0.8vw,14px)]">
        <img src={docIcon} alt="" className="mt-0.5 h-4 w-4 shrink-0" />
        <p>{consultation.note}</p>
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-wrap justify-end gap-x-4 gap-y-3 text-[clamp(12px,0.8vw,14px)]">
        <button
          type="button"
          className="flex items-center gap-1.5 text-royal-blue"
        >
          <img src={eye_icon} alt="" className="h-4 w-4" />
          <span>View Details</span>
        </button>

        <button
          type="button"
          className="flex items-center gap-1.5 text-gray-500"
        >
          <img src={downloadIcon} alt="" className="h-4 w-4" />
          <span>Download</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowShareOptions(!showShareOptions)}
            aria-expanded={showShareOptions}
            aria-haspopup="true"
            className="flex items-center gap-1.5 text-green-600"
          >
            <img src={shareIcon} alt="" className="h-4 w-4" />
            <span>Share</span>
          </button>

          {showShareOptions && (
            <div className="absolute right-0 top-full z-20 mt-2 min-w-32 rounded-lg border border-gray-200 bg-white py-2 shadow-lg">
              <button
                type="button"
                className="flex w-full items-center gap-3 px-3 py-2 text-left text-royal-blue hover:bg-cloud-break">
                <img src={email_button_blue} />
                <span>Email</span>
              </button>

              <button
                type="button"
                className="flex w-full items-center gap-3 px-3 py-2 text-left text-royal-blue hover:bg-cloud-break">
                <img src={chat_button_blue} />
                <span>Chat</span>
              </button>

              <button
                type="button"
                className="flex w-full items-center gap-3 px-3 py-2 text-left text-royal-blue hover:bg-cloud-break"
              >
                <img src={ccricon} />
                <span>CCR</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Consultation_card;