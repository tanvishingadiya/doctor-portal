// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useState } from "react";
import AdminButton from "../common/AdminButton";
import SettingsToggle from "./SettingsToggle";

// --------------------------------------------------------- Notification Settings Card --------------------------------------------------------- //
const NotificationSettings = ({ onSave }) => {
    const [emailNotifications, setEmailNotifications] = useState(false);
    const [inAppNotifications, setInAppNotifications] = useState(false);
    const [smsNotifications, setSmsNotifications] = useState(true);

    return (
        <section className="flex min-w-0 flex-col gap-4 rounded-[10px] bg-himalayan-white p-5 1024:min-h-[306px] 1024:gap-[22px] 1024:p-[34px] 1024:rounded-[16px]">
            <h2 className="font-poppins text-[18px] font-medium text-black">
                Notification Settings
            </h2>
            {/* Show the configured state of each notification channel. */}
            <div className="flex flex-col gap-3">
                <SettingsToggle
                    label="Email Notifications"
                    checked={emailNotifications}
                    onChange={setEmailNotifications}
                />
                <SettingsToggle
                    label="In-App Notifications"
                    checked={inAppNotifications}
                    onChange={setInAppNotifications}
                />
                <SettingsToggle
                    label="SMS Notifications"
                    checked={smsNotifications}
                    onChange={setSmsNotifications}
                />
            </div>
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

export default NotificationSettings;
