import settingsIcon from "../../../../assets/icons/patient/settings.svg";
import eyeIcon from "../../../../assets/icons/patient/view_icon.svg";
const DeviceList = ({ devices, onViewDetails, onOpenSettings }) => {
    return (
        <div className="mt-5 space-y-4">
            {devices.map((device) => {
                // Devices that are not connected get gray, disabled icons
                const iconClass = device.connected ? "" : "opacity-50 grayscale";
                return (
                    <div
                        key={device.id}
                        className="flex min-h-[64px] items-center justify-between gap-3 rounded-xl border
border-gray-400 bg-white px-3 py-3 font-poppins"
                    >
                        <div className="flex min-w-0 items-center gap-3">
                            <img src={device.icon} alt="" className="h-7 w-7 shrink-0" />
                            <span
                                className={`text-[clamp(13px,1.1vw,20px)] ${device.connected ? "text-gray-800" :
                                    "text-gray-500"}`}
                            >
                                {device.name}
                            </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-4">
                            <button
                                type="button"
                                disabled={!device.connected}
                                onClick={() => onOpenSettings(device.id)}
                                aria-label={`${device.name} settings`}
                                className="disabled:cursor-not-allowed"
                            >
                                <img src={settingsIcon} alt="" className={`h-5 w-5 ${iconClass}`} />
                            </button>
                            <button
                                type="button"
                                disabled={!device.connected}
                                onClick={() => onViewDetails(device.id)}
                                aria-label={`${device.name} details`}
                                className="disabled:cursor-not-allowed"
                            >
                                <img src={eyeIcon} alt="" className={`h-5 w-5 ${iconClass}`} />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
export default DeviceList;