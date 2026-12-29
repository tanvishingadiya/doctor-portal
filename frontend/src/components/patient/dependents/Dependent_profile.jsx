import { useState } from "react";
import avatar from "../../../assets/images/doctor/patient_avatar.png";
import rel_icon from "../../../assets/icons/patient/people_icon_purple.svg";
import clock from "../../../assets/icons/patient/Clock_Yellow.svg";
import backArrow from "../../../assets/icons/patient/back_button.svg";
import arrowIcon from "../../../assets/icons/patient/left_arrowhead.svg";
import consultations from "../../../data/patient/consultationsData";
import Consultation_card from "./Consultation_card";
import Empty_tab_message from "./Empty_tab_message";
import emptyMessages from "../../../data/patient/emptyMessagesData";

const tabs = [
  "Consultations",
  "Prescriptions",
  "Reports",
  "History",
  "Measurements",
];

const Dependent_profile = ({ dependent, onBack }) => {
  const [activeTab, setActiveTab] = useState("Consultations");

  return (
    <div className="mx-auto flex w-full flex-col gap-5 px-3 py-4 font-poppins sm:px-4 1024:px-5">
      {/* Back link */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 self-end text-royal-blue text-[clamp(16px,0.9vw,18px)]"
      >
        <img src={backArrow} alt="" className="h-4 w-4" />
        <span>Back</span>
      </button>

      {/* Header card */}
      <div className="rounded-2xl bg-cloud-break p-3 1024:p-4">
        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:gap-5">
          <div className="flex min-w-0 items-center gap-3 sm:w-[clamp(180px,18vw,250px)] sm:shrink-0">
            <img
              src={avatar}
              alt="avatar"
              className="h-11 w-11 shrink-0 rounded-full object-cover 1024:h-12 1024:w-12"
            />

            <div className="min-w-0">
              <p className="font-medium text-charcoal text-[clamp(18px,1vw,20px)]">
                {dependent.name}
              </p>
              <p className="mt-1 text-dim-grey text-[clamp(14px,0.85vw,16px)]">
                Age : {dependent.age}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-gray-300 pt-3 sm:border-l sm:border-t-0 sm:py-1 sm:pl-4">
            <div className="flex items-center gap-2 text-dim-gray text-[clamp(16px,0.9vw,18px)]">
              <img src={rel_icon} alt="" className="h-5 w-5 shrink-0" />
              <p>{dependent.relationship}</p>
            </div>

            <div className="flex items-center gap-2 text-laughing-orange text-[clamp(16px,0.9vw,18px)]">
              <img src={clock} alt="" className="h-4 w-4 shrink-0" />
              <p>Last visit: {dependent.lastvisit}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Dependent Records card */}
      <div className="rounded-2xl bg-cloud-break p-3 1024:p-4">
        <p className="mb-4 font-medium text-charcoal text-[clamp(16px,1.1vw,20px)]">
          Dependent Records
        </p>

        {/* Tab bar */}
        <div className="mb-4 grid grid-cols-5 gap-2 bg-white p-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`min-h-12 rounded-lg px-2 py-3 font-poppins text-[clamp(16px,0.9vw,18px)] ${activeTab === tab
                ? "bg-cotton-boll text-cerulean-blue"
                : "text-dark-prince"
                }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "Consultations" ? (
          <div className="rounded-xl bg-white p-3 sm:p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="font-medium text-charcoal text-[clamp(24px,1.25vw,28px)]">
                Consultation History
              </p>

              <button
                type="button"
                className="flex items-center gap-2 text-royal-blue text-[clamp(20px,1vw,24px)]"
              >
                <span>View all</span>
                <img src={arrowIcon} alt="" className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 1024:grid-cols-2">
              {consultations.map((item) => (
                <Consultation_card
                  key={item.id}
                  consultation={item}
                />
              ))}
            </div>
          </div>
        ) : (
          <Empty_tab_message
            title={emptyMessages[activeTab].title}
            text={emptyMessages[activeTab].text}
          />
        )}
      </div>
    </div>
  );
};

export default Dependent_profile;