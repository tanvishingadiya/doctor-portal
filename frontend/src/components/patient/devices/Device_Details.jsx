import Button from "../../common/Button";
import DeviceHeader from "../myhealth/connected_devices/DeviceHeader";

// onDisconnect is optional: only the Devices page passes it,
// so the My Health tab looks exactly the same as before.
const DeviceDetails = ({ device, details, onBack, onOpenSettings, onDisconnect }) => {
  return (
    <div className="mt-3 space-y-4">
      <DeviceHeader
        device={device}
        lastSync={details.lastSync}
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      <section className="rounded-xl bg-white p-3 1024:p-4">
        <h2 className="font-poppins font-medium text-charcoal text-[clamp(18px,0.9vw,20px)]">
          Device Info
        </h2>

        <div className="mt-4 space-y-1 rounded-xl border border-blue-200 p-3 font-poppins text-dark-prince text-[clamp(16px,0.9vw,18px)]">
          <p>Device Name: {details.deviceName}</p>
          <p>Device ID: {details.deviceId}</p>
          <p className="pt-2 text-cerulean-blue">
            Connected Since: {details.connectedSince}
          </p>
        </div>
      </section>

      <section className="rounded-xl bg-white p-3 1024:p-4">
        <h2 className="font-poppins font-medium text-charcoal text-[clamp(18px,0.9vw,20px)]">
          Connected Devices
        </h2>

        <div className="mt-4 space-y-5 rounded-xl border border-blue-200 p-3 font-poppins 1024:p-4">
          {details.metrics.map((metric) => (
            <div key={metric.id} className="flex items-end gap-3 1024:gap-4">
              <span className="w-20 shrink-0 text-dark-prince text-[clamp(18px,0.95vw,20px)] 1024:w-40">
                {metric.label}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-right text-dim-grey text-[clamp(14px,0.8vw,16px)]">
                  {metric.value}
                </p>

                {/* gray track, then a colored bar whose width comes from percent */}
                <div className="h-2.5 w-full rounded-full bg-gray-200">
                  <div
                    className="h-2.5 rounded-full"
                    style={{ width: `${metric.percent}%`, backgroundColor: metric.color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {onDisconnect && (
        <div className="flex justify-end">
          <Button shine size="lg" onClick={onDisconnect}>
            Disconnect
          </Button>
        </div>
      )}
    </div>
  );
};

export default DeviceDetails;
