import { useState } from "react";

import textIcon from "../../../assets/icons/patient/text_icon.svg";
import photoIcon from "../../../assets/icons/patient/photo_icon.svg";
import videoIcon from "../../../assets/icons/patient/video_icon.svg";
import articleIcon from "../../../assets/icons/patient/article_icon.svg";
import linkIcon from "../../../assets/icons/patient/link_icon.svg";
import hashtagIcon from "../../../assets/icons/patient/hashtag_icon.svg";
import tagDoctorIcon from "../../../assets/icons/patient/tag_doctor_icon.svg";
import thumbnailIcon from "../../../assets/icons/patient/thumbnail_icon.svg";

import avatarImage from "../../../assets/images/doctor/patient_avatar.png";

// Tabs are fixed. "type" decides which input is shown, "placeholder" is the hint text.
const tabs = [
  { id: "text", label: "Text", icon: textIcon, type: "textarea", placeholder: "Write something…" },
  { id: "photo", label: "Photo", icon: photoIcon, type: "file", accept: "image/*", placeholder: "Add a photo to share your moment" },
  { id: "video", label: "Video", icon: videoIcon, type: "file", accept: "video/*", placeholder: "Share a video update" },
  { id: "article", label: "Article", icon: articleIcon, type: "textarea", placeholder: "Add a short description…" },
  { id: "link", label: "Link", icon: linkIcon, type: "input", placeholder: "Paste a link here" },
];

const attachOptions = [
  { id: "hashtags", label: "Hashtags", icon: hashtagIcon },
  { id: "tagDoctor", label: "Tag doctor", icon: tagDoctorIcon },
  { id: "thumbnail", label: "Thumbnail", icon: thumbnailIcon },
];

const inputTextClass =
  "w-full bg-transparent font-Poppins text-[14px] font-normal leading-[24px] text-dove-grey outline-none placeholder:text-dove-grey @min-[701px]/dashboard:text-[16px]";

const CreatePost = ({ userName, role }) => {
  const [activeTab, setActiveTab] = useState("text");
  const [fileName, setFileName] = useState("");

  const currentTab = tabs.find((tab) => tab.id === activeTab);

  const handleTabChange = (id) => {
    setActiveTab(id);
    setFileName(""); // reset selected file when switching tab
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setFileName(file ? file.name : "");
  };

  return (
    <section className="flex w-full max-w-full min-w-0 flex-col gap-[30px] overflow-hidden rounded-[16px] bg-cloud-break p-[20px]">
      <h2 className="font-Poppins text-[20px] font-bold leading-[30px] text-black">
        Create Post
      </h2>

      <div className="flex flex-col gap-[30px] rounded-[10px] border border-lilac-murmur bg-white p-[20px]">
        {/* User info */}
        <div className="flex items-center gap-[24px]">
          <img
            src={avatarImage}
            alt={userName}
            className="h-[50px] w-[50px] rounded-full object-cover"
          />
          <div className="flex flex-col gap-[4px]">
            <p className="font-Poppins text-[18px] font-medium leading-[27px] text-black">
              {userName}
            </p>
            <p className="font-Lato text-[12px] font-medium leading-[14px] text-cool-gray">
              {role}
            </p>
          </div>
        </div>

        <p className="font-Poppins text-[20px] font-medium leading-[30px] text-dim-grey">
          What would you like to share?
        </p>

        {/* Tabs (clickable) */}
        <div
          role="tablist"
          aria-label="Post type"
          className="flex items-center overflow-x-auto"
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.id)}
                className={`flex shrink-0 cursor-pointer items-center gap-[10px] rounded-t-[14px] px-[15px] py-[17px] font-Lato text-[16px] font-normal leading-[29px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-medium-slate-blue @min-[701px]/dashboard:text-[24px] ${
                  isActive
                    ? "bg-carte-blanche text-medium-slate-blue"
                    : "bg-white text-dark-prince hover:bg-ghost-white"
                }`}
              >
                <img
                  src={tab.icon}
                  alt=""
                  className={`h-[30px] w-[30px] transition-opacity ${
                    isActive ? "" : "opacity-90"
                  }`}
                />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Input area: changes with the selected tab */}
        <div
          role="tabpanel"
          className="flex min-h-[108px] w-full overflow-hidden rounded-[12px] border border-lavender-mist bg-ghost-white"
        >
          {/* Left gray icon block (Photo / Video / Article / Link only) */}
          {activeTab !== "text" && (
            <div className="flex w-[72px] shrink-0 items-center justify-center bg-[#E9E6F5] @min-[701px]/dashboard:w-[100px]">
              {/* Same icon turned gray, as in Figma */}
              <img
                src={currentTab.icon}
                alt=""
                className="h-[32px] w-[32px] brightness-50 grayscale @min-[701px]/dashboard:h-[44px] @min-[701px]/dashboard:w-[44px]"
              />
            </div>
          )}

          <div
            className={`flex min-w-0 flex-1 px-[26px] py-[15px] ${
              activeTab === "text" ? "items-start" : "items-center"
            }`}
          >
            {currentTab.type === "textarea" && (
              <textarea
                key={currentTab.id}
                rows={activeTab === "text" ? 3 : 2}
                placeholder={currentTab.placeholder}
                className={`${inputTextClass} resize-none ${
                  activeTab === "article" ? "h-[24px] overflow-hidden" : ""
                }`}
              />
            )}

            {currentTab.type === "input" && (
              <input
                key={currentTab.id}
                type="url"
                placeholder={currentTab.placeholder}
                className={inputTextClass}
              />
            )}

            {currentTab.type === "file" && (
              <label className="flex w-full cursor-pointer items-center">
                <span
                  className={`${inputTextClass} block truncate ${
                    fileName ? "text-black" : ""
                  }`}
                >
                  {fileName || currentTab.placeholder}
                </span>
                <input
                  type="file"
                  accept={currentTab.accept}
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>
        </div>

        {/* Hashtags / Tag doctor / Thumbnail */}
        <div className="grid grid-cols-1 gap-[10px] border-b border-child-of-light py-[2px] @min-[701px]/dashboard:grid-cols-3">
          {attachOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className="flex w-full cursor-pointer items-center justify-center gap-[10px] rounded-[14px] bg-foundation-white px-[15px] py-[12px] font-Lato text-[16px] font-normal leading-[29px] text-dark-prince transition-colors hover:bg-carte-blanche @min-[701px]/dashboard:text-[24px]"
            >
              <img src={option.icon} alt="" className="h-[30px] w-[30px]" />
              {option.label}
            </button>
          ))}
        </div>

        {/* Bottom buttons */}
        <div className="flex flex-wrap items-center justify-end gap-[20px] border-b border-child-of-light px-[14px] py-[2px]">
          <button
            type="button"
            className="h-[40px] w-[88px] rounded-[15px] bg-biloxi-blue font-Lato text-[16px] font-normal leading-[30px] text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            className="h-[40px] w-[97px] rounded-[15px] border border-biloxi-blue bg-white font-Lato text-[16px] font-normal leading-[30px] text-biloxi-blue"
          >
            Preview
          </button>
          <button
            type="button"
            className="h-[40px] rounded-[15px] px-[25px] font-Lato text-[20px] font-normal leading-[30px] text-purple-hills"
          >
            Share
          </button>
        </div>
      </div>
    </section>
  );
};

export default CreatePost;