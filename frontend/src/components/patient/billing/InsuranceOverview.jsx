// Insurance details (status, provider, policy info) come from the dummy data file
import { billingData } from "../../../data/patient/billingData";
// Placeholder profile picture used for the insurance provider
import ProfileIcon from "../../../assets/icons/patient/profile_blank.svg";

// The 5 labels are fixed (same for every patient), so they are written here.
const detailRows = [
  { label: "Insurance Details :", key: "policyNumber" },
  { label: "Policy Holder :", key: "policyHolder" },
  { label: "Coverage Type :", key: "coverageType" },
  { label: "Valid From :", key: "validFrom" },
  { label: "Valid Until :", key: "validUntil" },
];

export default function InsuranceOverview() {
  return (
    // Both come from BillingSectionCard in BillingPage.jsx, so it shows only once.
    <section className="w-full">
      {/* White inner card */}
      <div className="flex w-full flex-col gap-[14px] rounded-[16px] bg-white px-[16px] py-[20px] sm:px-[41px] sm:py-[36px]">
        {/* Status bar */}
        {/* Shows "Insurance Status:" (fixed text) and the status value (from dummy data) */}
        <div className="flex w-full flex-wrap items-center gap-[8px] bg-wash-me px-[10px] py-[16px] sm:py-[30px]">
          {/* Fixed text */}
          <p className="font-Lato text-[18px] font-bold leading-[22px] text-black sm:text-[24px] sm:leading-[29px]">
            Insurance Status:
          </p>
          {/* Status value from dummy data, shown in green  */}
          <span className="font-Lato text-[18px] font-bold leading-[22px] text-liberty-green sm:text-[24px] sm:leading-[29px]">
            {billingData.status}
          </span>
        </div>

        {/* Provider row: logo + name */}
        <div className="flex w-full min-w-0 items-center gap-[16px] sm:gap-[54px]">
          <img
            src={ProfileIcon}
            alt=""
            className="h-[56px] w-[56px] shrink-0 rounded-full object-cover sm:h-[97px] sm:w-[97px]"
          />
          {/* Provider name from dummy data */}
          <p className="min-w-0 font-Lato text-[18px] font-regular leading-[22px] text-black sm:text-[24px] sm:leading-[29px]">
            {billingData.provider}
          </p>
        </div>

        {/* "Insurance Details" heading */}
        <h3 className="mt-[10px] border-y border-brainstem-grey py-[16px] font-Poppins text-[20px] font-bold leading-[30px] text-black sm:mt-[16px]">
          Insurance Details
        </h3>

        {/* Details list */}
        <div className="flex w-full flex-col gap-[3px]">
          {/* One row is created for each item in detailRows */}
          {detailRows.map((row) => (
            <div
              key={row.label}
              className="flex flex-col sm:flex-row sm:items-center"
            >
              {/* Label (fixed text) */}
              <p className="font-Poppins text-[14px] font-normal leading-[21px] text-black sm:w-[194px] sm:shrink-0 sm:text-[18px] sm:leading-[27px]">
                {row.label}
              </p>
              {/* Value from dummy data, picked using the row's "key" */}
              <p className="min-w-0 break-words font-Poppins text-[16px] font-semibold leading-[24px] text-black sm:text-[20px] sm:leading-[30px]">
                {billingData[row.key]}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom line */}
        <div className="mt-[10px] w-full border-t border-brainstem-grey sm:mt-[16px]" />
      </div>
    </section>
  );
}