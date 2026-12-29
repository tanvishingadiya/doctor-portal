import arrowLeftIcon from "../../../../assets/icons/patient/back_button.svg";
import settingsIcon from "../../../../assets/icons/patient/settings.svg";
// Top part shared by the details view and the settings view:
// the Back button + the "Connected Devices" card with one device row.
// onOpenSettings is optional: if you pass it, the settings icon is shown.
const DeviceHeader = ({ device, lastSync, onBack, onOpenSettings }) => {
    return (
        <>
            <div className="flex justify-end px-1 py-2">
                <button
                    type="button"
                    onClick={onBack}
                    className="flex items-center gap-2 font-poppins text-royal-blue text-
[clamp(12px,0.9vw,16px)] hover:underline"
                >
                    <img src={arrowLeftIcon} alt="" className="h-4 w-4" />
                    Back
                </button>
            </div>
            <section className="rounded-2xl bg-white p-3 1024:p-4">
                <h2 className="font-poppins font-semibold text-gray-900 text-
[clamp(14px,1.1vw,20px)]">
                    Connected Devices
                </h2>
                <div className="mt-5 flex min-h-[64px] flex-wrap items-center justify-between gap-3 rounded-xl border border-rainy-grey px-3 py-3">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 font-poppins
text-[clamp(12px,1.05vw,18px)]">
                        <img src={device.icon} alt="" className="h-7 w-7 shrink-0" />
                        <span className="text-dim-gray">
                            {device.name}
                        </span>
                        <span className="text-byzantine-night-blue">
                            Last Sync: {lastSync}
                        </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-5">
                        {onOpenSettings && (
                            <button type="button" onClick={onOpenSettings} aria-label="Open settings">
                                <img src={settingsIcon} alt="" className="h-5 w-5" />
                            </button>
                        )}
                        {/* Green dot = connected */}
                        <span className="h-2 w-2 rounded-full bg-welsh-green" arialabel="Connected" />
                    </div>
                </div>
            </section>
        </>
    );
};
export default DeviceHeader;