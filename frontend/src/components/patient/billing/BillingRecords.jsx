// Billing records come from the dummy data file
import { billingRecordsData } from "../../../data/patient/billingData";
// Used to move to another page (the invoice page)
import { useNavigate } from "react-router-dom";

// Action icons used in the table (view, download, print)
import ViewIcon from "../../../assets/icons/patient/view_dark.svg";
import DownloadIcon from "../../../assets/icons/patient/purple_downloadicon.svg";
import PrintIcon from "../../../assets/icons/patient/print_icon_blue.svg";

// Table heading row (fixed, same for every patient).
// "key" tells which value to take from the dummy data.
// "label" is the heading text shown in the table.
const COLUMNS = [
  { key: "invoiceNo", label: "Invoice No" },
  { key: "service", label: "Service" },
  { key: "billingDate", label: "Billing Date" },
  { key: "amount", label: "Amount" },
  { key: "insurance", label: "Insurance" },
  { key: "finalAmount", label: "Final Amount" },
];

// The last column of every row has 3 icon buttons: view, download, print
const ACTIONS = [
  { key: "view", label: "View invoice", icon: ViewIcon },
  { key: "download", label: "Download invoice", icon: DownloadIcon },
  { key: "print", label: "Print invoice", icon: PrintIcon },
];

export default function BillingRecords() {
  // Navigate to the selected invoice; other record actions are handled separately.
  // Take the list of records from the dummy data
  const { records } = billingRecordsData;
  // Function used to change the page
  const navigate = useNavigate();

  return (
    // Outer lilac card
    <section className="flex w-full min-w-0 flex-col gap-3 rounded-2xl bg-cloud-break p-3 sm:gap-5 sm:p-5">
      {/* Inner white card. On small screens the table scrolls sideways */}
      <div className="w-full min-w-0 overflow-x-auto rounded-2xl bg-white p-3 sm:p-5">
        {/* Keep the table hidden when there are no billing records to display. */}
        {/* If there are no records, show a message instead of the table */}
        {records.length === 0 ? (
          <p className="py-6 text-center font-Lato text-sm text-dim-grey">
            No invoices found.
          </p>
        ) : (
          <table className="w-full min-w-200 table-auto border-collapse text-left font-Lato">
            {/* Heading row */}
            <thead className="bg-pale-lilac font-Poppins text-liberty-blue">
              <tr>
                {/* Each heading is created from the COLUMNS list */}
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className="whitespace-nowrap px-4 py-4 text-sm font-bold sm:px-15"
                  >
                    {col.label}
                  </th>
                ))}
                {/* The last heading "Actions" is written separately (for the icons) */}
                <th
                  scope="col"
                  className="whitespace-nowrap px-4 py-4 text-center text-sm font-medium sm:px-5"
                >
                  Actions
                </th>
              </tr>
            </thead>

            {/*  Data rows  */}
            <tbody>
              {/* One row is created for each record */}
              {records.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-child-of-light last:border-b-0"
                >
                  {/* The 6 data cells of the row. An empty value shows "-" */}
                  {COLUMNS.map((col) => (
                    <td
                      key={col.key}
                      className="whitespace-nowrap px-4 py-4 text-sm text-rainmaker sm:px-15"
                    >
                      {item[col.key] || "-"}
                    </td>
                  ))}

                  {/* Last cell: action icons (view, download, print) */}
                  <td className="px-4 py-4 sm:px-5">
                    <div className="flex items-center justify-center gap-3">
                      {ACTIONS.map((action) => (
                        <button
                          key={action.key}
                          type="button"
                          aria-label={action.label}
                          onClick={() => {
                            // Clicking View opens the invoice page for this record
                            if (action.key === "view") {
                              navigate(
                                `/patient/insurance-billing/invoice/${encodeURIComponent(item.invoiceNo)}`,
                              );
                              return;
                            }

                          }}
                          className="shrink-0 cursor-pointer rounded"
                        >
                          <img src={action.icon} alt="" className="size-5" />
                        </button>
                      ))}
                    </div>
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