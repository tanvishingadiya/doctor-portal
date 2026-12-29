import settingsIcon from "../../../assets/icons/patient/settings.svg";
import eyeIcon from "../../../assets/icons/patient/view_icon.svg";
import unlinkIcon from "../../../assets/icons/patient/disconnect.svg";

// One device row. Only a connected device shows "Last Sync", the "Synced"
// badge and the red unlink icon. Others are gray with disabled icons.
const DeviceRow = ({ device, lastSync, onViewDetails, onOpenSettings }) => {
  const iconClass = device.connected ? "" : "opacity-50 grayscale";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-silver bg-white px-3 py-3 font-poppins 1024:px-4">

      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">

        <img
          src={device.icon}
          alt=""
          className="h-6 w-6 shrink-0 1024:h-7 1024:w-7"
        />

        <span className={`text-[clamp(18px,1vw,20px)] ${device.connected ? "text-dim-gray" : "text-dim-gray"}`}>
          {device.name}
        </span>

        {device.connected && (
          <>
            <span className="text-[clamp(18px,1vw,20px)] text-byzantine-night-blue">
              Last Sync: {lastSync}
            </span>

            <span className="rounded-full bg-honeydew-green px-2 py-1 text-[clamp(10px,0.65vw,12px)] text-welsh-green">
              Synced
            </span>
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3 1024:gap-4">

        <button
          type="button"
          disabled={!device.connected}
          onClick={() => onOpenSettings(device.id)}
          aria-label={`${device.name} settings`}
          className="disabled:cursor-not-allowed"
        >
          <img
            src={settingsIcon}
            alt=""
            className={`h-5 w-5 ${iconClass}`}
          />
        </button>

        <button
          type="button"
          disabled={!device.connected}
          onClick={() => onViewDetails(device.id)}
          aria-label={`${device.name} details`}
          className="disabled:cursor-not-allowed"
        >
          <img
            src={eyeIcon}
            alt=""
            className={`h-5 w-5 ${iconClass}`}
          />
        </button>

        {/* Red unlink icon: no action yet */}
        {device.connected && (
          <button type="button" aria-label={`Unlink ${device.name}`}>
            <img
              src={unlinkIcon}
              alt=""
              className="h-5 w-5"
            />
          </button>
        )}
      </div>

    </div>
  );
};

export default DeviceRow;
