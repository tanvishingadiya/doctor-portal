//---------------------Imports----------------//

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import Button from "../../common/Button";
import profileShieldCheckIcon from "../../../assets/icons/doctor/profile_shield_check.svg";

import SecurityActionCard from "./SecurityActionCard";
import ChangePasswordModal from "../../modal/ChangePasswordModal";
import TwoFactorCodeModal from "../../modal/TwoFactorCodeModal";
import CommonRadio from "../common/CommonRadio";

import { authStore } from "../../../services/store/authStore";

//---------------------Two Factor Methods----------------//

const twoFactorMethods = [
  { id: "sms", title: "SMS" },
  { id: "whatsapp", title: "WhatsApp" },
];

//---------------------Security Settings----------------//

const SecuritySettings = ({phone}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeModal, setActiveModal] = useState(null);
  const [isTwoFactorExpanded, setIsTwoFactorExpanded] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState("whatsapp");

  const handleLogout = () => {
    queryClient.clear();
    authStore.clearSession();
    navigate("/auth/doctor-signin", { replace: true });
  };

  return (
    <>
      <section className="rounded-2xl bg-himalayan-white p-4 640:px-6 640:pb-6 640:pt-0 1024:px-8 1024:pb-8 1024:pt-0">
        {/* Section heading */}
        <h2 className="flex min-h-[60px] items-center border-b border-dim-grey text-base font-semibold text-black 640:min-h-[74px] 640:font-poppins 640:text-lg 640:leading-[27px]">
          Security Settings
        </h2>

        {/* Change password */}
        <div className="mt-6 640:mt-8">
          <SecurityActionCard
            type="password"
            title="Change Password"
            description="Update your password to keep your account secure"
            onClick={() => setActiveModal("password")}
          />
        </div>

        {/* Two-factor authentication toggle */}
        <button
          type="button"
          aria-expanded={isTwoFactorExpanded}
          aria-controls="two-factor-content"
          onClick={() => setIsTwoFactorExpanded((expanded) => !expanded)}
          className="mt-6 flex min-h-[80px] w-full max-w-[1363px] cursor-pointer items-center gap-3 rounded-[10px] border border-american-glory bg-white p-3 text-left shadow-sm 640:mt-[38px] 640:min-h-[95px] 640:gap-5 640:p-[10px]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-aqua-squeeze 640:h-[60px] 640:w-[60px]">
            <img
              src={profileShieldCheckIcon}
              alt=""
              className="h-6 w-6 640:h-[28px] 640:w-[28px]"
            />
          </span>

          <span className="flex-1">
            <span className="block text-base font-semibold text-black 640:text-lg">
              Two-Factor Authentication
            </span>
            <span className="mt-1.5 block text-sm leading-5 text-cool-gray 640:mt-2 640:text-base">
              Add an extra layer of security to your account
            </span>
          </span>
        </button>

        {/* Two-factor authentication options */}
        {isTwoFactorExpanded && (
          <div
            id="two-factor-content"
            className="mt-6 w-full max-w-[1385px] 640:mt-7"
          >
            <div className="flex flex-col gap-2.5 640:pt-[25px]">
              <h3 className="font-poppins text-lg font-semibold leading-normal text-black 640:text-[22px] 640:leading-[33px]">
                Help protect your account
              </h3>

              <p className="max-w-[690px] font-lato text-base font-medium leading-normal text-cool-gray 640:text-lg 640:leading-[22px]">
                Set up two-factor authentication and we&apos;ll send you a
                notification to check it&apos;s you if someone logs in from a
                device that we don&apos;t recognise.
              </p>
            </div>

            <div className="mt-6 space-y-6 640:mt-[38px] 640:space-y-[30px]">
              {twoFactorMethods.map((method) => (
                <CommonRadio
                  key={method.id}
                  name="twoFactorMethod"
                  value={method.id}
                  checked={selectedMethod === method.id}
                  onChange={() => {
                    setSelectedMethod(method.id);
                    setActiveModal("two-factor-code");
                  }}
                  inputClassName="size-5 shrink-0 cursor-pointer accent-biloxi-blue 640:size-[32px]"
                  className={`flex min-h-[72px] flex-row-reverse items-center justify-between gap-3 rounded-[10px] border border-american-glory bg-white p-3 shadow-profile-card 640:gap-4 640:p-[10px] ${
                    method.id === "sms" ? "640:h-[95px]" : "640:h-[85px]"
                  }`}
                  contentClassName="flex-1"
                >
                  <span className="flex flex-col justify-center gap-2 font-lato font-medium 640:gap-3">
                    <span className="block text-base leading-5 text-black 640:text-lg 640:leading-[22px]">
                      {method.title}
                    </span>
                    <span className="block text-sm leading-[18px] text-cool-gray 640:text-base 640:leading-[19px]">
                      We&apos;ll send a code to the mobile number that you
                      choose.
                    </span>
                  </span>
                </CommonRadio>
              ))}
            </div>
          </div>
        )}

        {/* Log out */}
        <div className="mt-6 flex justify-center 640:mt-[38px]">
          <Button
            type="button"
            onClick={handleLogout}
            shine
            variant="unstyled"
            size="unstyled"
            className="h-[52px] w-full max-w-[218px] cursor-pointer rounded-[15px] bg-khmer-curry px-6 py-3 font-lato text-base text-white hover:bg-red-glow 640:h-[60px] 640:text-xl"
          >
            Log out
          </Button>
        </div>
      </section>

      {/* Change password modal */}
      {activeModal === "password" && (
        <ChangePasswordModal onClose={() => setActiveModal(null)} />
      )}

      {/* Two-factor verification modal */}
      {activeModal === "two-factor-code" && (
        <TwoFactorCodeModal
  method={selectedMethod}
  phone={phone}
  onClose={() => setActiveModal(null)}
/>
      )}
    </>
  );
};

export default SecuritySettings;