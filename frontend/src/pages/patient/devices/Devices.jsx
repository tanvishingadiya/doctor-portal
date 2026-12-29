import { useState } from "react";
import { devices, fitbitDetails } from "../../../data/patient/HealthData";
import ConnectedDevicesCard from
    "../../../components/patient/devices/ConnectedDevicesCard";
// Details and Settings screens are shared with the My Health > Connected Devices tab
import DeviceDetails from "../../../components/patient/devices/Device_Details";
import DeviceSettings from
    "../../../components/patient/myhealth/connected_devices/DeviceSettings";
const Devices = () => {
    // Which screen is open: "list", "details" or "settings"
    const [view, setView] = useState("list");
    const [selectedId, setSelectedId] = useState(null);
    const selectedDevice = devices.find((d) => d.id === selectedId);
    const openDetails = (id) => {
        setSelectedId(id);
        setView("details");
    };
    const openSettings = (id) => {
        setSelectedId(id);
        setView("settings");
    };
    const goBack = () => setView("list");
    return (
        <div className="w-full p-3 1024:p-4">
            <div className="w-full rounded-2xl bg-cloud-break p-2 1024:p-3">
                {view === "list" && (
                    <ConnectedDevicesCard onViewDetails={openDetails} onOpenSettings={openSettings}
                    />
                )}
                {view === "details" && (
                    <DeviceDetails
                        device={selectedDevice}
                        details={fitbitDetails}
                        onBack={goBack}
                        onOpenSettings={() => setView("settings")}
                        onDisconnect={() => {
                            // No action decided yet
                        }}
                    />
                )}
                {view === "settings" && (
                    <DeviceSettings
                        device={selectedDevice}
                        lastSync={fitbitDetails.lastSync}
                        onBack={goBack}
                    />
                )}
            </div>
        </div>
    );
};
export default Devices;