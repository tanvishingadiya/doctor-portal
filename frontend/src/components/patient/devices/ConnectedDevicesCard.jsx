import { devices, fitbitDetails } from "../../../data/patient/HealthData";
import left_arrowhead from "../../../assets/icons/patient/left_arrowhead.svg"
import DeviceRow from "./DeviceRow";

const ConnectedDevicesCard = ({ onViewDetails, onOpenSettings }) => {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-4 pt-2">
        <h2 className="font-poppins font-medium text-charcoal text-[clamp(18px,1vw,20px)]">
          Connected Devices
        </h2>

        {/* "View all": no action yet */}
        <button
          type="button"
          className="flex items-center gap-1 font-poppins font-medium text-royal-blue text-[clamp(16px,0.95vw,20px)] hover:underline"
        >
          View all
          <img
            src={left_arrowhead}
            alt="left_arrowhead"
            className="h-5 w-5"
          />
        </button>
      </div>

      <div className="space-y-3 rounded-xl bg-white p-3 1024:p-4">
        {devices.map((device) => (
          <DeviceRow
            key={device.id}
            device={device}
            lastSync={fitbitDetails.lastSync}
            onViewDetails={onViewDetails}
            onOpenSettings={onOpenSettings}
          />
        ))}
      </div>
    </>
  );
};

export default ConnectedDevicesCard;
