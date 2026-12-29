import DeviceHeader from "./DeviceHeader";
const DeviceDetails = ({ device, details, onBack, onOpenSettings }) => {
  return (
    <div className="mt-3 space-y-3">
      <DeviceHeader
        device={device}
        lastSync={details.lastSync}
        onBack={onBack}
        onOpenSettings={onOpenSettings}
      />

      <section className="rounded-lg bg-white p-4">
        <h2 className="text-sm font-semibold font-poppins text-gray-900">Device Info</h2>

        <div className="mt-3 space-y-1 rounded-lg border border-gray-300 p-3 text-[16px] font-poppins text-gray-600">
          <p>Device Name: {details.deviceName}</p>
          <p>Device ID: {details.deviceId}</p>
          <p className="pt-1 text-[#0A78AE]">Connected Since: {details.connectedSince}</p>
        </div>
      </section>

      <section className="rounded-lg bg-white p-4">
        <h2 className="text-sm font-semibold font-poppins text-gray-900">Connected Devices</h2>

        <div className="mt-3 space-y-4 rounded-lg border border-gray-300 font-poppins p-4">
          {details.metrics.map((metric) => (
            <div key={metric.id} className="flex items-end gap-4">
              <span className="w-30 shrink-0 text-xs text-dark-prince">{metric.label}</span>

              <div className="flex-1">
                <p className="text-right text-[10px] text-dim-grey">{metric.value}</p>
                {/* gray track, then a colored bar whose width comes from percent */}
                <div className="h-1.5 w-full rounded-full bg-gray-200">
                  <div
                    className="h-1.5 rounded-full"
                    style={{ width: `${metric.percent}%`, backgroundColor: metric.color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default DeviceDetails;