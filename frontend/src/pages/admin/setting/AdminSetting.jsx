// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useState } from "react";
import ConsultationSettings from "../../../components/admin/settings/ConsultationSettings";
import FeeConfiguration from "../../../components/admin/settings/FeeConfiguration";
import NotificationSettings from "../../../components/admin/settings/NotificationSettings";
import OtpSettings from "../../../components/admin/settings/OtpSettings";
import CountryCompliance from "../../../components/admin/settings/CountryCompliance";
import SettingsModal from "../../../components/admin/settings/SettingsModal";

// --------------------------------------------------------- Admin Settings Page --------------------------------------------------------- //
const AdminSetting = () => {
    // --------------------------------------------------------- Confirmation Dialog State --------------------------------------------------------- //
    // Shared confirmation dialog is opened by each settings card's Save button.
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    // --------------------------------------------------------- Confirmation Dialog Actions --------------------------------------------------------- //
    const openConfirmation = () => setIsConfirmOpen(true);
    const closeConfirmation = () => setIsConfirmOpen(false);

    return (
        <>
            {/* --------------------------------------------------------- Settings Panels --------------------------------------------------------- */}
            {/* Arrange settings cards in two responsive columns when space allows. */}
            <main className="mt-6 grid min-w-0 grid-cols-1 gap-5 font-lato text-black 768:grid-cols-2 1024:mt-8 1024:gap-5 1920:mt-[42px]">
                {/* --------------------------------------------------------- Consultation, Notifications, and Compliance --------------------------------------------------------- */}
                {/* Consultation, notification, and country-compliance controls. */}
                <div className="flex min-w-0 flex-col gap-5">
                    <ConsultationSettings onSave={openConfirmation} />
                    <NotificationSettings onSave={openConfirmation} />
                    <CountryCompliance onSave={openConfirmation} />
                </div>
                {/* --------------------------------------------------------- Fee and OTP Settings --------------------------------------------------------- */}
                {/* Fee and one-time-password controls. */}
                <div className="flex min-w-0 flex-col gap-5">
                    <FeeConfiguration onSave={openConfirmation} />
                    <OtpSettings onSave={openConfirmation} />
                </div>
            </main>
            {/* --------------------------------------------------------- Save Confirmation Dialog --------------------------------------------------------- */}
            {/* Confirm or dismiss the pending settings change dialog. */}
            <SettingsModal
                isOpen={isConfirmOpen}
                onCancel={closeConfirmation}
                onConfirm={closeConfirmation}
            />
        </>
    );
};

export default AdminSetting;
