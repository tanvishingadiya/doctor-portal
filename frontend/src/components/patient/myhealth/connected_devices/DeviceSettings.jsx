import { useState } from "react";
import { dataPermissions } from "../../../../data/patient/HealthData";
import ToggleSwitch from "../../../common/ToggleSwitch";
import DeviceHeader from "./DeviceHeader";
import tick from "../../../../assets/icons/patient/blue_tick_icon.svg";
const DeviceSettings = ({ device, lastSync, onBack }) => {
    const [autoSync, setAutoSync] = useState(true);
    const [shareWithDoctor, setShareWithDoctor] = useState(true);
    const [permissions, setPermissions] = useState(dataPermissions);
    const handlePermission = (id) => {
        setPermissions(
            permissions.map((p) => (p.id === id ? { ...p, checked: !p.checked } : p))
        );
    };
    return (
        <div className="mt-4 space-y-5">
            <DeviceHeader device={device} lastSync={lastSync} onBack={onBack} />
            <section className="rounded-2xl bg-white p-3 1024:p-4">
                <h2 className="font-poppins font-semibold text-gray-900 text-
[clamp(14px,1.1vw,20px)]">
                    Sync Settings
                </h2>
                <div className="mt-6 flex min-h-[76px] flex-wrap items-center gap-4 rounded-xl border
border-platinum px-3 py-3">
                    <ToggleSwitch value={autoSync} onChange={setAutoSync} label="Auto Sync" />
                    <span className="font-poppins text-charcoal text-[clamp(14px,1.15vw,21px)]">
                        Auto Sync
                    </span>
                </div>
            </section>
            <section className="rounded-2xl bg-white p-3 1024:p-4">
                <h2 className="font-poppins font-semibold text-gray-900 text-
[clamp(14px,1.1vw,20px)]">
                    Data Permissions
                </h2>
                <div className="mt-6 space-y-4">
                    {permissions.map((p) => (
                        <label
                            key={p.id}
                            className="flex min-h-[76px] cursor-pointer items-center gap-4 rounded-xl border
border-platinum bg-white px-3 py-3 font-poppins text-charcoal text-
[clamp(14px,1.15vw,21px)]"
                        >
                            <input
                                type="checkbox"
                                checked={p.checked}
                                onChange={() => handlePermission(p.id)}
                                className="peer sr-only"
                            />
                            {/* The square you see */}
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl
border border-royal-blue text-royal-blue peer-focus-visible:ring-2 peer-focus-visible:ringblue-400">
                                {p.checked && (
                                    <img
                                        src={tick}
                                        alt=""
                                        className="h-3 w-3 object-contain"
                                    />
                                )}
                            </span>
                            {p.label}
                        </label>
                    ))}
                </div>
            </section>
            <section className="rounded-2xl bg-white p-3 1024:p-4">
                <h2 className="font-poppins font-semibold text-gray-900 text-
[clamp(14px,1.1vw,20px)]">
                    Privacy
                </h2>
                <div className="mt-6 flex min-h-[76px] flex-wrap items-center gap-4 rounded-xl border
border-platinum px-3 py-3">
                    <ToggleSwitch
                        value={shareWithDoctor}
                        onChange={setShareWithDoctor}
                        label="Share data with doctor"
                    />
                    <span className="font-poppins text-charcoal text-[clamp(14px,1.15vw,21px)]">
                        Share data with doctor
                    </span>
                </div>
            </section>
        </div>
    );
};
export default DeviceSettings;