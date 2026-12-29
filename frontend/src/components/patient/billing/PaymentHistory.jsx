// Needed to remember which filter tab is selected
import { useState } from "react";
// Payment list comes from the dummy data file
import { paymentHistoryData } from "../../../data/patient/billingData";

// Each one must match the "category" value in the dummy data. "All" shows everything.
const FILTERS = ["All", "Consultations", "Subscriptions"];

const COLUMNS = [
  { key: "date", label: "Date", width: "13%", color: "text-black" },
  { key: "service", label: "Service", width: "20%", color: "text-dim-grey" },
  { key: "doctor", label: "Doctor", width: "13%", color: "text-dim-grey" },
  { key: "amount", label: "Amount", width: "12%", color: "text-dim-grey" },
  { key: "method", label: "Method", width: "14%", color: "text-azul" },
  { key: "status", label: "Status", width: "12%", color: "text-liberty-green" },
];

// Keep the fields the same in the card and table layouts.
// View Receipt is design only for now, so there is no click action.
function ReceiptButton({ className = "" }) {
  return (
    <button
      type="button"
      className={`flex h-[40px] cursor-default items-center justify-center whitespace-nowrap rounded-[10px] bg-biloxi-blue px-[10px] font-Lato text-[14px] font-normal text-white 1700:px-[20px] 1700:text-[16px] ${className}`}
    >
      View Receipt
    </button>
  );
}

export default function PaymentHistory() {
  const { payments } = paymentHistoryData;
  const [activeFilter, setActiveFilter] = useState("All");

  // "All" keeps the full list; the other tabs match a payment category.
  const visiblePayments =
    activeFilter === "All"
      ? payments
      : payments.filter((item) => item.category === activeFilter);

  return (
    <section className="flex w-full min-w-0 flex-col gap-[12px] 768:gap-[16px] 1536:gap-[20px]">
      {/* Filter buttons: scroll sideways on very small screens */}
      <div className="flex w-full gap-[8px] overflow-x-auto pb-1 768:gap-[16px] 1536:gap-[23px]">
        {FILTERS.map((filter) => {
          const isActive = filter === activeFilter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`shrink-0 cursor-default whitespace-nowrap rounded-[14px] border border-bellflower-blue px-[12px] py-[10px] font-Poppins text-[14px] font-normal leading-[24px] text-black 768:px-[14px] 768:py-[14px] 768:text-[16px] ${
                isActive ? "bg-moon-white" : "bg-white"
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* White card */}
      <div className="w-full min-w-0 rounded-[14px] bg-white py-[10px]">
        {visiblePayments.length === 0 && (
          <p className="px-[14px] py-[24px] text-center font-Poppins text-[14px] text-dim-grey">
            No payments history available.
          </p>
        )}

        {/* Mobile, tablet and small laptop */}
        {visiblePayments.length > 0 && (
          <div className="flex flex-col 1280:hidden">
            {visiblePayments.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-[14px] border-b border-child-of-light px-[12px] py-[16px] last:border-b-0 640:px-[20px] 1024:px-[24px] 1024:py-[20px]"
              >

                <div className="grid grid-cols-1 gap-x-[20px] gap-y-[10px] 420:grid-cols-2 768:grid-cols-3 1024:gap-x-[32px] 1024:gap-y-[14px]">
                  {COLUMNS.map((col) => (
                    <div key={col.key} className="flex min-w-0 flex-col">
                      <span className="font-Poppins text-[12px] leading-[18px] text-textPlaceholder">
                        {col.label}
                      </span>
                      <span
                        className={`break-words font-Poppins text-[14px] font-normal leading-[22px] 768:text-[16px] 768:leading-[24px] ${col.color}`}
                      >
                        {item[col.key] || "-"}
                      </span>
                    </div>
                  ))}
                </div>
                {/* Full width on phones */}
                <ReceiptButton className="w-full 420:w-[165px]" />
              </div>
            ))}
          </div>
        )}

        {/* Desktop: table view */}
        {visiblePayments.length > 0 && (
          <table className="hidden w-full table-fixed border-collapse text-left font-Poppins 1280:table">
            <colgroup>
              {COLUMNS.map((col) => (
                <col key={col.key} style={{ width: col.width }} />
              ))}
              <col style={{ width: "16%" }} />
            </colgroup>

            <tbody>
              {visiblePayments.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-child-of-light last:border-b-0"
                >
                  {COLUMNS.map((col) => (
                    <td
                      key={col.key}
                      className={`break-words px-[10px] py-[16px] text-[13px] font-normal leading-[22px] 1536:px-[16px] 1536:py-[20px] 1536:text-[16px] 1536:leading-[24px] 1700:px-[24px] 1700:py-[24px] 1700:text-[18px] 1700:leading-[27px] ${col.color}`}
                    >
                      {item[col.key]}
                    </td>
                  ))}
                  <td className="px-[10px] py-[8px] 1536:px-[16px] 1700:px-[24px]">
                    <ReceiptButton className="w-full max-w-[165px]" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}