// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useState } from "react";
import AdminButton from "../common/AdminButton";
import SettingsToggle from "./SettingsToggle";


const expiryOptions = ["30 seconds", "1 minute", "2 minutes"];
const inputClass =
    "h-[38px] w-full rounded-[9px] border border-palladium bg-white px-3 font-lato text-[14px] text-black outline-none placeholder:italic placeholder:text-cool-gray focus:border-cornflower-blue 1024:h-[44px] 1024:text-[16px]";

// --------------------------------------------------------- OTP Settings Card --------------------------------------------------------- //
const OtpSettings = ({ onSave }) => {
    // Store the editable expiry, retry, and reset values for the card.
    const [expiry, setExpiry] = useState("30 seconds");
    const [retryLimit, setRetryLimit] = useState("3");
    const [limitReset, setLimitReset] = useState("");
    const [emailOtp, setEmailOtp] = useState(false);
    const [inAppOtp, setInAppOtp] = useState(true);
    const [smsOtp, setSmsOtp] = useState(false);
    return (
        <section className=" flex min-w-0 flex-col gap-4 rounded-[10px] bg-himalayan-white p-5 1024:min-h-[754px] 1024:gap-[22px] 1024:p-[34px] 1024:rounded-[16px]">
            <h2 className="mt-1 mb-5 font-poppins text-[20px] font-medium text-black">
                OTP Settings
            </h2>
            {/* Choose how long a one-time password remains valid. */}
            <fieldset className="flex flex-col gap-1">
                <legend className="mb-3 font-lato text-[18px] text-black 1024:text-[18px]">
                    OTP Expiry Time
                </legend>
                {expiryOptions.map((option) => (
                    <label key={option} className="flex w-fit cursor-pointer items-center gap-2 font-lato text-[14px] text-black 1024:text-[16px]">
                        <input
                            type="radio"
                            name="otp-expiry"
                            value={option}
                            checked={expiry === option}
                            onChange={() => setExpiry(option)}
                            className="size-4 accent-cornflower-blue"
                        />
                        {option}
                    </label>
                ))}
            </fieldset>
            <label className="flex flex-col gap-1 font-lato text-[18px] text-black 1024:text-[18px]">
                Retry Limit
                <input
                    type="number"
                    min="1"
                    value={retryLimit}
                    onChange={(event) => setRetryLimit(event.target.value)}
                    className={inputClass}
                />
            </label>
            {/* Set retry limits and when those limits reset. */}
            <label className="flex flex-col gap-1 font-lato text-[18px] text-black 1024:text-[18px]">
                Limit Reset
                <input
                    type="text"
                    value={limitReset}
                    onChange={(event) => setLimitReset(event.target.value)}
                    placeholder="1 day"
                    className={inputClass}
                />
            </label>
            {/* Select the channels that can deliver one-time passwords. */}
            <fieldset className="flex flex-col gap-3">
                <legend className=" mb-5 font-lato text-[18px] text-black 1024:text-[18px]">
                    OTP Location
                </legend>
                <SettingsToggle
                    label="Email OTP"
                    checked={emailOtp}
                    onChange={setEmailOtp}
                />
                <SettingsToggle
                    label="In-App OTP"
                    checked={inAppOtp}
                    onChange={setInAppOtp}
                />
                <SettingsToggle
                    label="SMS OTP"
                    checked={smsOtp}
                    onChange={setSmsOtp}
                />
            </fieldset>
            <AdminButton
                radius="md"
                onClick={onSave}
                className="!h-[42px] !w-[160px] !px-4 !text-[14px] 1024:!h-[56px] 1024:!w-[210px] 1024:!text-[16px]"
            >
                Save Changes
            </AdminButton>
        </section>
    );
};

export default OtpSettings;
