//---------------------Imports----------------//

import { useState } from "react";
import Button from "../common/Button";
import DoctorTextField from "../doctor/common/DoctorTextField";
import CommonCheckbox from "../doctor/common/CommonCheckbox";

import apiClient from "../../services/api/client";
import { authStore } from "../../services/store/authStore";

import closeIcon from "../../assets/icons/admin/close.svg";
import eyeIcon from "../../assets/icons/admin/eye.svg";
import closeEyeIcon from "../../assets/icons/admin/close_eye.svg";
import profileCheckIcon from "../../assets/icons/doctor/profile_check.svg";

//---------------------Change Password Modal----------------//

const ChangePasswordModal = ({ onClose }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [logoutOtherDevices, setLogoutOtherDevices] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!currentPassword) {
      setErrorMessage("Enter your current password.");
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage("New password must be at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(newPassword).length > 72) {
      setErrorMessage("New password is too long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("New password and confirmation do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiClient.patch(
        "/api/doctor/profile/security/password",
        {
          currentPassword,
          newPassword,
          confirmPassword,
          logoutOtherDevices,
        }
      );

      const newToken = response.data?.data?.token;

      if (newToken) {
        const session = authStore.getSession();

        if (session?.user) {
          authStore.setSession({
            token: newToken,
            user: session.user,
          });
        }
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMessage(
        response.data?.message || "Password changed successfully."
      );
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Could not change your password. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center overflow-y-auto bg-black/25 p-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden 640:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-password-title"
        className="my-auto flex max-h-[calc(100dvh-1rem)] w-full max-w-[792px] flex-col overflow-y-auto rounded-[12px] bg-white p-4 shadow-xl [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-[420px]:p-3 640:h-[674px] 640:max-h-[calc(100dvh-2.5rem)] 640:w-[calc(100vw-40px)] 640:p-[40px]"
      >
        <div className="relative flex flex-col gap-2 max-[420px]:gap-1 640:gap-[18px]">
          <h2
            id="change-password-title"
            className="font-poppins text-lg font-medium leading-7 text-(--color-black) max-[420px]:text-base max-[420px]:leading-6 640:text-xl 640:leading-[30px]"
          >
            Change Password
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close popup"
            className="absolute right-0 top-0 flex h-[24px] w-[24px] shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-50 640:top-[3px]"
          >
            <img src={closeIcon} alt="" className="h-[24px] w-[24px]" />
          </button>

          <p className="font-lato text-sm font-medium leading-5 text-(--color-dim-grey) max-[420px]:text-xs max-[420px]:leading-4 640:text-xl 640:leading-6">
            Your new password must be at least 8 characters.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mt-5 flex flex-col gap-3 max-[420px]:mt-3 max-[420px]:gap-2 640:mt-9 640:gap-[18px]">
            <div className="relative">
              <DoctorTextField
                type={showCurrentPassword ? "text" : "password"}
                name="currentPassword"
                autoComplete="current-password"
                placeholder="Current password"
                aria-label="Current password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                disabled={isSubmitting}
                required
                className="h-[58px] w-full rounded-[12px] border border-overcast-concrete px-4 pr-12 font-lato text-base leading-5 text-overcast-concrete outline-none placeholder:text-overcast-concrete max-[420px]:h-12 max-[420px]:px-3 max-[420px]:pr-11 max-[420px]:text-sm max-[420px]:leading-5 640:h-[78px] 640:px-8 640:pr-14 640:text-[22px] 640:leading-[26px]"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword((visible) => !visible)}
                aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md hover:bg-gray-100 640:right-4"
              >
                <img src={showCurrentPassword ? eyeIcon : closeEyeIcon} alt="" className="size-5" />
              </button>
            </div>

            <div className="relative">
              <DoctorTextField
                type={showNewPassword ? "text" : "password"}
                name="newPassword"
                autoComplete="new-password"
                placeholder="New password"
                aria-label="New password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                disabled={isSubmitting}
                required
                minLength={8}
                className="h-[58px] w-full rounded-[12px] border border-overcast-concrete px-4 pr-12 font-lato text-base leading-5 text-overcast-concrete outline-none placeholder:text-overcast-concrete max-[420px]:h-12 max-[420px]:px-3 max-[420px]:pr-11 max-[420px]:text-sm max-[420px]:leading-5 640:h-[78px] 640:px-8 640:pr-14 640:text-[22px] 640:leading-[26px]"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((visible) => !visible)}
                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md hover:bg-gray-100 640:right-4"
              >
                <img src={showNewPassword ? eyeIcon : closeEyeIcon} alt="" className="size-5" />
              </button>
            </div>

            <div className="relative">
              <DoctorTextField
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Retype new password"
                aria-label="Confirm new password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                disabled={isSubmitting}
                required
                minLength={8}
                className="h-[58px] w-full rounded-[12px] border border-overcast-concrete px-4 pr-12 font-lato text-base leading-5 text-overcast-concrete outline-none placeholder:text-overcast-concrete max-[420px]:h-12 max-[420px]:px-3 max-[420px]:pr-11 max-[420px]:text-sm max-[420px]:leading-5 640:h-[78px] 640:px-8 640:pr-14 640:text-[22px] 640:leading-[26px]"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md hover:bg-gray-100 640:right-4"
              >
                <img src={showConfirmPassword ? eyeIcon : closeEyeIcon} alt="" className="size-5" />
              </button>
            </div>

            <p className="mt-[-4px] font-lato text-base leading-5 text-(--color-contemporary-blue) max-[420px]:mt-0 max-[420px]:text-sm 640:mt-[-10px] 640:text-[22px] 640:leading-[26px]">
              Forgotten your password?
            </p>

            <CommonCheckbox
              checked={logoutOtherDevices}
              onChange={(event) =>
                setLogoutOtherDevices(event.target.checked)
              }
              checkedIcon={profileCheckIcon}
              disabled={isSubmitting}
              boxClassName={`h-[24px] w-[24px] rounded-[4px] border border-adonis ${
                logoutOtherDevices ? "bg-alpine-white" : "bg-white"
              } max-[420px]:h-5 max-[420px]:w-5 640:h-[30px] 640:w-[30px] 640:rounded-[5px]`}
              className="mt-[6px] gap-3 font-lato text-sm font-medium leading-5 text-(--color-dim-grey) max-[420px]:mt-0 max-[420px]:h-auto max-[420px]:gap-2 max-[420px]:text-xs max-[420px]:leading-4 640:h-[48px] 640:gap-[22px] 640:text-xl 640:leading-6"
            >
              <span className="640:max-w-[502px]">
                Log out of other devices. Choose this if someone else used
                your account.
              </span>
            </CommonCheckbox>

            {errorMessage && (
              <p role="alert" className="font-lato text-sm text-red-600">
                {errorMessage}
              </p>
            )}

            {successMessage && (
              <p role="status" className="font-lato text-sm text-green-700">
                {successMessage}
              </p>
            )}

            <div className="mt-2 max-[420px]:mt-0 640:mt-6">
              <Button
                type="submit"
                disabled={isSubmitting}
                variant="unstyled"
                size="unstyled"
                className="flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[10px] bg-biloxi-blue px-5 font-poppins text-base font-medium leading-6 text-white transition-colors hover:bg-medium-persian-blue disabled:cursor-not-allowed disabled:opacity-60 max-[420px]:h-10 max-[420px]:text-sm max-[420px]:leading-5 640:h-[50px] 640:text-xl 640:leading-[30px]"
              >
                {isSubmitting ? "Updating…" : "Change Password"}
              </Button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
};

export default ChangePasswordModal;
