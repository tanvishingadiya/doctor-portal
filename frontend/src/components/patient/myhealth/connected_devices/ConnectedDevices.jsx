import { useState } from "react";
import { devices, fitbitDetails } from "../../../../data/patient/HealthData";
import DeviceList from "./DeviceList";
import DeviceDetails from "./DeviceDetails";
import DeviceSettings from "./DeviceSettings";

const ConnectedDevices = () => {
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

  if (view === "details") {
    return (
      <DeviceDetails
        device={selectedDevice}
        details={fitbitDetails}
        onBack={goBack}
        onOpenSettings={() => setView("settings")}
      />
    );
  }

  if (view === "settings") {
    return (
      <DeviceSettings
        device={selectedDevice}
        lastSync={fitbitDetails.lastSync}
        onBack={goBack}
      />
    );
  }

  return (
    <section className="mt-4 rounded-2xl bg-white p-3 1024:p-4">
      <h2 className="font-poppins text-[clamp(14px,1.1vw,20px)] font-semibold text-gray-900">
        Connected Devices
      </h2>
      <DeviceList
        devices={devices}
        onViewDetails={openDetails}
        onOpenSettings={openSettings}
      />
    </section>
  );
};

export default ConnectedDevices;
