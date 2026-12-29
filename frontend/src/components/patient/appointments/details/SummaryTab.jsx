/* Appointment summary tab */

const parseJsonList = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_e) {
      return value ? [value] : [];
    }
  }
  return [];
};

const SummaryTab = ({ appointment }) => {
  const rows = [
    { label: "Doctor Name", value: appointment?.doctorName || "—" },
    { label: "Consultation Type", value: appointment?.consultationType || "Video Call" },
    { label: "Reason for Visit", value: appointment?.symptoms || "—" },
  ];

  const visitSummary = parseJsonList(appointment?.visit_summary);
  const careInstructions = parseJsonList(appointment?.care_instructions);

  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-2xl bg-cloud-break p-3 420:gap-4 420:p-4 640:gap-6 640:px-[10px] 640:py-5">
      <h3 className="font-poppins text-[24px] font-medium leading-9 text-noble-black">
        Visit Info
      </h3>

      <div className="overflow-hidden rounded-[10px] border border-lilac-murmur bg-white">
        {rows.map((item) => (
          <div key={item.label} className="border-b border-lilac-murmur px-4 py-3">
            <p className="mb-2 font-lato text-[12px] leading-[14px] text-dim-gray">
              {item.label}
            </p>
            <p className="break-words font-poppins text-[16px] leading-6 text-black">
              {item.value}
            </p>
          </div>
        ))}

        {/* Visit Summary */}
        <div className="border-b border-lilac-murmur px-4 py-3">
          <p className="mb-3 font-lato text-[16px] leading-6 text-dim-gray">
            Visit Summary
          </p>
          {visitSummary.length === 0 ? (
            <p className="font-poppins text-[14px] text-dim-grey">
              No visit summary added yet.
            </p>
          ) : (
            visitSummary.map((line, idx) => (
              <p key={`${line}-${idx}`} className="font-poppins text-[16px] leading-6 text-black">
                <span className="mr-1 text-[12px]">-</span>
                {line}
              </p>
            ))
          )}
        </div>

        {/* Care Instructions */}
        <div className="px-4 py-3">
          <p className="mb-3 font-lato text-[16px] leading-6 text-dim-gray">
            Care Instructions
          </p>
          {careInstructions.length === 0 ? (
            <p className="font-poppins text-[14px] text-dim-grey">
              No care instructions added yet.
            </p>
          ) : (
            careInstructions.map((line, idx) => (
              <p key={`${line}-${idx}`} className="font-poppins text-[16px] leading-6 text-black">
                <span className="mr-1 text-[12px]">-</span>
                {line}
              </p>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default SummaryTab;
