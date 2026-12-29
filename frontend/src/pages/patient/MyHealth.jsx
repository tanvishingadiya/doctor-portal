import { useState } from "react";
import HealthOverview from "../../components/patient/myhealth/HealthOverview";
import HealthTabs from "../../components/patient/myhealth/HealthTabs";
import HealthHistory from "../../components/patient/myhealth/health_history/HealthHistory";
import Lifestyle from "../../components/patient/myhealth/lifestyle/Lifestyle";
import FamilyHistory from "../../components/patient/myhealth/family_history/FamilyHistory";
import ConnectedDevices from "../../components/patient/myhealth/connected_devices/ConnectedDevices";
// Each tab id points to the component that should be shown
const tabContent = {
    history: <HealthHistory />,
    lifestyle: <Lifestyle />,
    family: <FamilyHistory />,
    devices: <ConnectedDevices />,
};
const MyHealth = () => {
    // Which tab is open right now. "history" is the default tab.
    const [activeTab, setActiveTab] = useState("history");
    return (
        <div className="space-y-5 p-3 1024:p-4">
            <HealthOverview />
            <div className="rounded-2xl bg-cloud-break p-2 1024:p-3">
                <HealthTabs activeTab={activeTab} onChange={setActiveTab} />
                {tabContent[activeTab]}
            </div>
        </div>
    );
};
export default MyHealth;