// Invoice data (patient name, invoice number, amounts, etc.) comes from the dummy data file
import { invoiceDetailsData } from "../../../data/patient/billingData";

// Placeholder profile picture for the patient
import ProfileIcon from "../../../assets/icons/patient/profile_blank.svg";

// Fixed part (same for every patient): section titles and row labels.

const SECTIONS = [
  {
    title: "Invoice Summary",
    rows: [
      { label: "Invoice No:", key: "invoiceNo" },
      { label: "Date:", key: "date" },
      { label: "Status:", key: "status", green: true },
    ],
  },
  {
    title: "Service Breakdown",
    rows: [
      { label: "Consultation Fee:", key: "consultationFee" },
      { label: "Additional Charges:", key: "additionalCharges" },
    ],
  },
  {
    title: "Insurance Section",
    rows: [
      { label: "Insurance Applied:", key: "insuranceApplied", green: true },
      { label: "Covered Amount:", key: "coveredAmount" },
      { label: "Remaining Amount:", key: "remainingAmount" },
    ],
  },
];

export default function InvoiceDetails() {
  // All changeable values (name, amounts, dates) are read from this object
  const invoice = invoiceDetailsData;

  return (
    // Outer wrapper
    <div className="w-full px-3 pt-4 pb-4 sm:px-4 sm:pt-5 2xl:px-5 2xl:pt-[30px] 2xl:pb-5">
      {/* Lilac card that holds the heading and the white card */}
      <section className="flex w-full flex-col gap-[17px] rounded-[16px] bg-cloud-break px-[10px] py-[20px]">
        {/* "Invoice Details"  */}
        <h2 className="font-Lato text-[clamp(22px,2vw,28px)] font-bold leading-[34px] text-black">
          Invoice Details
        </h2>

        {/* White inner card with all the invoice information */}
        <div className="flex w-full flex-col gap-[14px] rounded-[16px] bg-white px-[clamp(16px,2.7vw,41px)] py-[clamp(20px,2.4vw,36px)]">
          {/*Top row: patient info (left) and buttons (right)*/}
          <div className="flex w-full flex-col gap-[16px] lg:flex-row lg:items-center lg:justify-between">
            {/* Patient picture and name */}
            <div className="flex min-w-0 items-center gap-[clamp(16px,3.5vw,54px)]">
              {/* Round patient picture */}
              <img
                src={ProfileIcon}
                alt=""
                className="size-[clamp(60px,6.3vw,97px)] shrink-0 rounded-full object-cover"
              />
              {/* Patient name: bold (from dummy data) */}
              <p className="min-w-0 break-words font-Lato text-[clamp(22px,2vw,30px)] font-regular leading-[36px] text-black">
                {invoice.patientName}
              </p>
            </div>

            {/* Print and Download */}
            <div className="flex w-full gap-[clamp(12px,1.4vw,22px)] lg:w-auto">
              {/* Print button */}
              <button
                type="button"
                className="flex h-[clamp(44px,4vw,60px)] flex-1 cursor-default items-center justify-center rounded-[15px] border border-biloxi-blue bg-orochimaru/10 font-Lato text-[clamp(16px,1.3vw,20px)] font-normal text-biloxi-blue lg:w-[clamp(140px,14vw,218px)] lg:flex-none"
              >
                Print
              </button>
              {/* Download button*/}
              <button
                type="button"
                className="flex h-[clamp(44px,4vw,60px)] flex-1 cursor-default items-center justify-center rounded-[15px] bg-biloxi-blue font-Lato text-[clamp(16px,1.3vw,20px)] font-normal text-white lg:w-[clamp(140px,14vw,218px)] lg:flex-none"
              >
                Download
              </button>
            </div>
          </div>

          {/* Sections: one block for each item in SECTIONS */}
          {SECTIONS.map((section) => (
            <div key={section.title} className="flex w-full flex-col gap-[14px]">
              {/* Section title with a line above and a line below */}
              <div className="flex w-full flex-col gap-[16px]">
                <hr className="border-t border-brainstem-grey" />
                {/* Section title */}
                <h3 className="font-Poppins text-[clamp(18px,1.4vw,20px)] font-bold leading-[30px] text-black">
                  {section.title}
                </h3>
                <hr className="border-t border-brainstem-grey" />
              </div>

              {/* Rows of this section (label on the left, value on the right) */}
              <div className="flex w-full max-w-[500px] flex-col gap-[3px]">
                {section.rows.map((row) => (
                  // Two columns: label column and value column
                  <div
                    key={row.label}
                    className="grid grid-cols-[clamp(140px,42%,200px)_1fr] items-center"
                  >
                    {/* Label */}
                    <p className="font-Poppins text-[clamp(14px,1.2vw,18px)] font-normal leading-[27px] text-black">
                      {row.label}
                    </p>
                    {/* Dummy data values */}
                    <p
                      className={`min-w-0 break-words font-Poppins text-[clamp(16px,1.35vw,20px)] font-bold leading-[30px] ${
                        row.green ? "text-liberty-green" : "text-black"
                      }`}
                    >
                      {invoice[row.key]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Bottom line at the end of the card */}
          <hr className="border-t border-brainstem-grey" />
        </div>
      </section>
    </div>
  );
}